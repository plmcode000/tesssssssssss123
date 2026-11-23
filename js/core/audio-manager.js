/**
 * ============================================================================
 * HỆ THỐNG ÂM THANH DÙNG CHUNG (SHARED AUDIO MANAGER)
 * ============================================================================
 * - Ưu tiên phát file nhạc thật từ `assets/music/theme.mp3` nếu tồn tại.
 * - Nếu chưa có file MP3 hoặc phát sinh lỗi tải, tự động chuyển sang bộ tổng hợp
 *   Piano & Cosmic Pad (Web Audio API) tích hợp sẵn với giai điệu 8/3 dịu dàng.
 * - Trạng thái nhạc (đang phát / tạm dừng / âm lượng) được giữ nguyên xuyên suốt
 *   khi chuyển đổi qua lại giữa 4 màn hình.
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});
  var ASSETS = GalaxyApp.ASSETS;

  var AudioManager = {
    isPlaying: false,
    volume: 0.55,
    mode: 'synth', // 'file' | 'synth'
    blockedByPolicy: false,
    initialized: false,

    _audioEl: null,
    _fileChecked: false,
    _fileAvailable: false,

    _ctx: null,
    _masterGain: null,
    _padGain: null,
    _pianoBus: null,
    _stepTimer: null,
    _stepIndex: 0,
    _activeNodes: [],

    init: function () {
      if (this.initialized) return;
      this.initialized = true;
      this._probeExternalAudio();
      this._emitChange();
    },

    _probeExternalAudio: function () {
      var self = this;
      var src = ASSETS && ASSETS.music && ASSETS.music.src;
      if (!src) {
        this._fileChecked = true;
        this._fileAvailable = false;
        return;
      }
      try {
        var el = new Audio();
        el.preload = 'metadata';
        el.loop = true;
        el.volume = this.volume;

        el.addEventListener('canplaythrough', function () {
          self._fileAvailable = true;
          self._fileChecked = true;
          self.mode = 'file';
          self._emitChange();
        });

        el.addEventListener('error', function () {
          self._fileAvailable = false;
          self._fileChecked = true;
          self.mode = 'synth';
          self._emitChange();
        });

        el.src = src;
        this._audioEl = el;
      } catch (e) {
        this._fileChecked = true;
        this._fileAvailable = false;
        this.mode = 'synth';
      }
    },

    getState: function () {
      return {
        isPlaying: this.isPlaying,
        volume: this.volume,
        mode: this.mode,
        blockedByPolicy: this.blockedByPolicy,
        title: (ASSETS && ASSETS.music && ASSETS.music.title) || 'Giai điệu Thanh Xuân 11B'
      };
    },

    _emitChange: function () {
      var detail = this.getState();
      try {
        global.dispatchEvent(new CustomEvent('galaxy:audio-change', { detail: detail }));
      } catch (e) {
        // Fallback harmlessly
      }
    },

    setVolume: function (val) {
      var clamped = Math.max(0, Math.min(1, Number(val)));
      if (isNaN(clamped)) return;
      this.volume = clamped;

      if (this._audioEl) {
        this._audioEl.volume = clamped;
      }
      if (this._ctx && this._masterGain) {
        var now = this._ctx.currentTime;
        this._masterGain.gain.cancelScheduledValues(now);
        this._masterGain.gain.setTargetAtTime(this.isPlaying ? clamped * 0.72 : 0.0001, now, 0.06);
      }
      this._emitChange();
    },

    play: function () {
      var self = this;
      this.init();
      this.blockedByPolicy = false;

      if (this._fileAvailable && this._audioEl) {
        this.mode = 'file';
        this._audioEl.volume = this.volume;
        var promise = this._audioEl.play();
        if (promise && typeof promise.then === 'function') {
          return promise
            .then(function () {
              self.isPlaying = true;
              self.blockedByPolicy = false;
              self._emitChange();
              return true;
            })
            .catch(function () {
              // Autoplay bị chặn hoặc file chưa sẵn sàng -> thử synth hoặc báo trạng thái
              return self._startSynth();
            });
        }
        this.isPlaying = true;
        this._emitChange();
        return Promise.resolve(true);
      }

      return this._startSynth();
    },

    pause: function () {
      this.isPlaying = false;
      if (this._audioEl && !this._audioEl.paused) {
        try {
          this._audioEl.pause();
        } catch (e) {}
      }
      this._stopSynthScheduler();
      if (this._ctx && this._masterGain) {
        var now = this._ctx.currentTime;
        this._masterGain.gain.cancelScheduledValues(now);
        this._masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
      this._emitChange();
    },

    toggle: function () {
      if (this.isPlaying) {
        this.pause();
        return Promise.resolve(false);
      }
      return this.play();
    },

    /** Gọi khi nhấn "Bắt đầu hành trình" để khởi động nhạc nếu chưa phát */
    ensureStartedOnJourney: function () {
      if (this.isPlaying) return Promise.resolve(true);
      return this.play();
    },

    _ensureAudioContext: function () {
      if (this._ctx) return true;
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      var ctx = new AudioCtx();
      this._ctx = ctx;

      var master = ctx.createGain();
      master.gain.value = 0.0001;

      // Soft stereo shimmer delay bus
      var delayL = ctx.createDelay(1.0);
      var delayR = ctx.createDelay(1.0);
      delayL.delayTime.value = 0.34;
      delayR.delayTime.value = 0.51;

      var fbGain = ctx.createGain();
      fbGain.gain.value = 0.34;

      var delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2100;

      var pianoBus = ctx.createGain();
      pianoBus.gain.value = 0.88;

      var padGain = ctx.createGain();
      padGain.gain.value = 0.24;

      pianoBus.connect(master);
      pianoBus.connect(delayL);
      delayL.connect(delayFilter);
      delayFilter.connect(fbGain);
      fbGain.connect(delayR);
      delayR.connect(delayL);
      delayFilter.connect(master);

      padGain.connect(master);
      master.connect(ctx.destination);

      this._masterGain = master;
      this._pianoBus = pianoBus;
      this._padGain = padGain;
      return true;
    },

    _startSynth: function () {
      var self = this;
      if (!this._ensureAudioContext()) {
        this.blockedByPolicy = true;
        this.isPlaying = false;
        this._emitChange();
        return Promise.resolve(false);
      }

      this.mode = 'synth';
      var resumePromise =
        this._ctx.state === 'suspended' ? this._ctx.resume() : Promise.resolve();

      return resumePromise
        .then(function () {
          var now = self._ctx.currentTime;
          self._masterGain.gain.cancelScheduledValues(now);
          self._masterGain.gain.setTargetAtTime(
            Math.max(0.0001, self.volume * 0.72),
            now,
            0.35
          );
          self.isPlaying = true;
          self.blockedByPolicy = false;
          self._startSynthScheduler();
          self._emitChange();
          return true;
        })
        .catch(function () {
          self.blockedByPolicy = true;
          self.isPlaying = false;
          self._emitChange();
          return false;
        });
    },

    _midiToFreq: function (midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    },

    _playPianoNote: function (midi, duration, velocity) {
      if (!this._ctx || !this._pianoBus || !this.isPlaying) return;
      var ctx = this._ctx;
      var now = ctx.currentTime;
      var freq = this._midiToFreq(midi);

      var noteGain = ctx.createGain();
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(4800, freq * 5.2), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 1.6), now + duration);

      // Warm acoustic-electric hybrid tone (fundamental sine + warm triangle overtone)
      var osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      var osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      var overGain = ctx.createGain();
      overGain.gain.setValueAtTime(0.16, now);
      overGain.gain.exponentialRampToValueAtTime(0.015, now + Math.min(0.6, duration * 0.5));

      var peak = 0.22 * (velocity || 0.8);
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(peak, now + 0.018);
      noteGain.gain.exponentialRampToValueAtTime(peak * 0.42, now + 0.35);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(filter);
      osc2.connect(overGain);
      overGain.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this._pianoBus);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.08);
      osc2.stop(now + duration + 0.08);
    },

    _playWarmPadChord: function (midis, duration) {
      if (!this._ctx || !this._padGain || !this.isPlaying) return;
      var ctx = this._ctx;
      var now = ctx.currentTime;

      midis.forEach(function (midi, idx) {
        var osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(this._midiToFreq(midi), now);
        osc.detune.setValueAtTime((idx - 1) * 4, now);

        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(950, now);

        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.085, now + 0.9);
        g.gain.linearRampToValueAtTime(0.06, now + duration - 0.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this._padGain);

        osc.start(now);
        osc.stop(now + duration + 0.1);
      }, this);
    },

    _startSynthScheduler: function () {
      if (this._stepTimer) return;
      var self = this;

      // Tiến trình hợp âm lãng mạn giọng Pha trưởng (F Major):
      // Fmaj9 -> Am7 -> Dm9 -> Bbmaj7 -> Gm7 -> C9sus4 -> Fmaj9 -> C/E
      var progression = [
        {
          pad: [53, 60, 64, 69],
          arp: [53, 60, 65, 67, 69, 72, 69, 65],
          melody: [77, null, 76, null, 74, null, 72, null]
        },
        {
          pad: [57, 64, 67, 72],
          arp: [57, 64, 67, 71, 72, 76, 72, 67],
          melody: [76, null, null, 74, 72, null, 69, null]
        },
        {
          pad: [50, 57, 60, 65],
          arp: [50, 57, 62, 64, 65, 69, 65, 62],
          melody: [74, null, 72, null, 77, null, 76, null]
        },
        {
          pad: [46, 58, 62, 69],
          arp: [46, 53, 58, 62, 65, 69, 65, 62],
          melody: [74, null, null, 72, 70, null, 69, null]
        },
        {
          pad: [55, 62, 65, 70],
          arp: [55, 62, 65, 69, 70, 74, 70, 65],
          melody: [74, null, 76, null, 77, null, 79, null]
        },
        {
          pad: [48, 55, 62, 65],
          arp: [48, 55, 60, 62, 65, 67, 65, 62],
          melody: [77, null, null, 76, 74, null, 72, null]
        },
        {
          pad: [53, 60, 65, 69],
          arp: [53, 60, 65, 69, 72, 76, 72, 69],
          melody: [81, null, 79, null, 77, null, 74, null]
        },
        {
          pad: [52, 60, 64, 67],
          arp: [52, 55, 60, 64, 67, 72, 67, 64],
          melody: [76, null, null, 74, 72, null, null, null]
        }
      ];

      var stepMs = 460; // Chậm rãi, nhẹ nhàng (~65 BPM 8th-notes)

      var tick = function () {
        if (!self.isPlaying) return;
        var barIdx = Math.floor(self._stepIndex / 8) % progression.length;
        var beatIdx = self._stepIndex % 8;
        var bar = progression[barIdx];

        if (beatIdx === 0) {
          self._playWarmPadChord(bar.pad, (stepMs * 8) / 1000);
        }

        var arpNote = bar.arp[beatIdx];
        if (arpNote) {
          self._playPianoNote(arpNote, 1.85, beatIdx === 0 ? 0.72 : 0.48);
        }

        var melNote = bar.melody[beatIdx];
        if (melNote) {
          self._playPianoNote(melNote, 2.5, 0.82);
        }

        self._stepIndex += 1;
      };

      tick();
      this._stepTimer = global.setInterval(tick, stepMs);
    },

    _stopSynthScheduler: function () {
      if (this._stepTimer) {
        global.clearInterval(this._stepTimer);
        this._stepTimer = null;
      }
    }
  };

  GalaxyApp.Audio = AudioManager;
})(window);
