/**
 * ============================================================================
 * CONTROLLER MÀN HÌNH 3 - THE FLOWERS OF 11B (THIỆP CÔ GIÁO & 17 BẠN NỮ)
 * ============================================================================
 * - Trung tâm là tấm thiệp lớn hình phong bì có vương miện và nơ lụa hồng của
 *   Cô Phùng Thị Kiều.
 * - Xung quanh là đúng 17 khung ảnh đồng đều cho 17 bạn nữ lớp 11B theo bố cục
 *   vòng cung 3D (tham chiếu Ảnh 3). Vũ Như Ngọc hoàn toàn đồng nhất về kích
 *   thước, viền và trang trí như 16 bạn còn lại.
 */
(function (global) {
  'use strict';

  var GalaxyApp = (global.GalaxyApp = global.GalaxyApp || {});

  var Screen3 = {
    allCards: [], // [0] = Cô Phùng Thị Kiều, [1..17] = 17 bạn nữ
    modalIdx: -1,
    modalEl: null,

    init: function () {
      var self = this;
      this.modalEl = document.getElementById('card-modal');

      this._buildAllCardsList();
      this._renderTeacherCenterpiece();
      this._renderStudentArcCards();
      this._setupBackgroundDecor();
      this._bindControls();
    },

    _buildAllCardsList: function () {
      var teacher = GalaxyApp.TEACHER;
      this.allCards = [
        {
          index: 0,
          role: 'teacher',
          badge: 'Người lái đò tận tâm · 11B',
          title: teacher.cardTitle,
          name: teacher.displayName,
          photo: teacher.photo,
          paragraphs: teacher.paragraphs,
          highlightLastParagraph: !!teacher.highlightLastParagraph
        }
      ];

      GalaxyApp.STUDENTS.forEach(function (st, idx) {
        self.allCards.push({
          index: idx + 1,
          role: 'student',
          badge: 'Bông hoa lớp 11B · #' + String(idx + 1).padStart(2, '0'),
          title: 'GỬI ' + st.name.toUpperCase(),
          name: st.name,
          photo: st.photo,
          paragraphs: st.paragraphs,
          highlightLastParagraph: false
        });
      });
    },

    _setupBackgroundDecor: function () {
      var leftFlora = document.getElementById('s3-floral-left');
      var rightFlora = document.getElementById('s3-floral-right');
      var bowImg = document.getElementById('s3-teacher-bow');
      if (leftFlora) leftFlora.src = GalaxyApp.ASSETS.backgrounds.rosesLeft;
      if (rightFlora) rightFlora.src = GalaxyApp.ASSETS.backgrounds.rosesRight;
      if (bowImg) bowImg.src = GalaxyApp.ASSETS.backgrounds.pinkRibbonBow;
    },

    _renderTeacherCenterpiece: function () {
      var self = this;
      var teacher = GalaxyApp.TEACHER;
      var photoEl = document.getElementById('s3-teacher-photo');
      var nameEl = document.getElementById('s3-teacher-name');
      var subEl = document.getElementById('s3-teacher-subtitle');
      var cardTrigger = document.getElementById('teacher-centerpiece-card');

      if (photoEl) {
        photoEl.src = teacher.photo;
        photoEl.alt = teacher.displayName;
      }
      if (nameEl) nameEl.textContent = teacher.displayName;
      if (subEl) subEl.textContent = teacher.envelopeSubtitle;

      if (cardTrigger) {
        cardTrigger.addEventListener('click', function () {
          self.openCardModal(0);
        });
        cardTrigger.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            self.openCardModal(0);
          }
        });
      }
    },

    _renderStudentArcCards: function () {
      var self = this;
      var stage = document.getElementById('students-arc-stage');
      if (!stage) return;
      stage.innerHTML = '';

      GalaxyApp.STUDENTS.forEach(function (student, idx) {
        var cardIndex = idx + 1;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'student-card';
        btn.setAttribute('data-slot', student.slot);
        btn.setAttribute('data-card-index', String(cardIndex));
        btn.setAttribute('aria-label', 'Mở thiệp chúc mừng ' + student.name);

        btn.innerHTML =
          '<div class="student-frame">' +
            '<div class="student-photo-wrap">' +
              '<img class="student-photo" src="' + student.photo + '" alt="' + student.name + '" loading="lazy" />' +
            '</div>' +
            '<span class="flower-accent flower-tl" aria-hidden="true">❀</span>' +
            '<span class="flower-accent flower-tr" aria-hidden="true">✿</span>' +
            '<span class="flower-accent flower-bl" aria-hidden="true">✿</span>' +
            '<span class="flower-accent flower-br" aria-hidden="true">❀</span>' +
          '</div>' +
          '<div class="student-nameplate">' +
            '<span class="student-name">' + student.name + '</span>' +
          '</div>';

        btn.addEventListener('click', function (e) {
          var rect = btn.getBoundingClientRect();
          GalaxyApp.Effects2D.spawnSparkle(
            rect.left + rect.width * 0.5,
            rect.top + rect.height * 0.5,
            10
          );
          self.openCardModal(cardIndex);
        });

        stage.appendChild(btn);
      });
    },

    _bindControls: function () {
      var self = this;
      var btnBack = document.getElementById('s3-btn-back');
      var btnNext = document.getElementById('btn-to-letter');
      var btnReadAll = document.getElementById('s3-btn-read-all');

      var audioToggle = document.getElementById('s3-audio-toggle');
      var audioLabel = document.getElementById('s3-audio-label');
      var audioIcon = document.getElementById('s3-audio-state-icon');
      var volBtn = document.getElementById('s3-volume-btn');
      var volPopover = document.getElementById('s3-volume-popover');
      var volSlider = document.getElementById('s3-volume-slider');

      var modalBackdrop = document.getElementById('card-modal-backdrop');
      var modalClose = document.getElementById('card-modal-close');
      var modalPrev = document.getElementById('card-modal-prev');
      var modalNext = document.getElementById('card-modal-next');

      if (btnBack) {
        btnBack.addEventListener('click', function () {
          GalaxyApp.Navigation.goTo(2);
        });
      }

      if (btnNext) {
        btnNext.addEventListener('click', function () {
          GalaxyApp.Navigation.goTo(4);
        });
      }

      if (btnReadAll) {
        btnReadAll.addEventListener('click', function () {
          self.openCardModal(0);
        });
      }

      if (audioToggle) {
        audioToggle.addEventListener('click', function () {
          GalaxyApp.Audio.toggle();
        });
      }

      if (volBtn && volPopover) {
        volBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          volPopover.classList.toggle('is-open');
        });
        document.addEventListener('click', function (e) {
          if (!volPopover.contains(e.target) && e.target !== volBtn) {
            volPopover.classList.remove('is-open');
          }
        });
      }

      if (volSlider) {
        volSlider.value = Math.round(GalaxyApp.Audio.volume * 100);
        volSlider.addEventListener('input', function () {
          GalaxyApp.Audio.setVolume(Number(volSlider.value) / 100);
        });
      }

      global.addEventListener('galaxy:audio-change', function (e) {
        var st = e.detail;
        if (audioLabel) {
          audioLabel.textContent = st.isPlaying ? 'Nhạc đang phát' : 'Nhạc tạm dừng';
        }
        if (audioIcon) {
          audioIcon.textContent = st.isPlaying ? '⏸' : '▶';
        }
        if (volSlider) {
          volSlider.value = Math.round(st.volume * 100);
        }
      });

      if (modalBackdrop) {
        modalBackdrop.addEventListener('click', function () {
          self.closeCardModal();
        });
      }
      if (modalClose) {
        modalClose.addEventListener('click', function () {
          self.closeCardModal();
        });
      }
      if (modalPrev) {
        modalPrev.addEventListener('click', function () {
          var total = self.allCards.length;
          self.openCardModal((self.modalIdx - 1 + total) % total);
        });
      }
      if (modalNext) {
        modalNext.addEventListener('click', function () {
          var total = self.allCards.length;
          self.openCardModal((self.modalIdx + 1) % total);
        });
      }

      global.addEventListener('keydown', function (e) {
        if (GalaxyApp.Navigation.currentScreen !== 3 || self.modalIdx < 0) return;
        if (e.key === 'Escape') self.closeCardModal();
        else if (e.key === 'ArrowLeft') {
          self.openCardModal((self.modalIdx - 1 + self.allCards.length) % self.allCards.length);
        } else if (e.key === 'ArrowRight') {
          self.openCardModal((self.modalIdx + 1) % self.allCards.length);
        }
      });
    },

    openCardModal: function (index) {
      var card = this.allCards[index];
      if (!card || !this.modalEl) return;

      this.modalIdx = index;

      // Đánh dấu card đang được chọn ở ngoài nền
      var activeEls = document.querySelectorAll('.student-card.is-selected, .teacher-centerpiece-card.is-selected');
      activeEls.forEach(function (el) {
        el.classList.remove('is-selected');
      });
      if (index === 0) {
        var tc = document.getElementById('teacher-centerpiece-card');
        if (tc) tc.classList.add('is-selected');
      } else {
        var sc = document.querySelector('.student-card[data-card-index="' + index + '"]');
        if (sc) sc.classList.add('is-selected');
      }

      var modalPhoto = document.getElementById('card-modal-photo');
      var modalBadge = document.getElementById('card-modal-badge');
      var modalTitle = document.getElementById('card-modal-title');
      var modalName = document.getElementById('card-modal-name');
      var modalMessage = document.getElementById('card-modal-message');
      var modalCounter = document.getElementById('card-modal-counter');
      var modalBow = document.getElementById('card-modal-bow');

      if (modalPhoto) {
        modalPhoto.src = card.photo;
        modalPhoto.alt = card.name;
      }
      if (modalBow) {
        modalBow.src = GalaxyApp.ASSETS.backgrounds.pinkRibbonBow;
      }
      if (modalBadge) modalBadge.textContent = card.badge;
      if (modalTitle) modalTitle.textContent = card.title;
      if (modalName) modalName.textContent = card.name;
      if (modalCounter) {
        modalCounter.textContent = String(index + 1).padStart(2, '0') + ' / ' + this.allCards.length;
      }

      if (modalMessage) {
        modalMessage.innerHTML = '';
        card.paragraphs.forEach(function (para, pIdx) {
          var p = document.createElement('p');
          p.textContent = para;
          if (card.highlightLastParagraph && pIdx === card.paragraphs.length - 1) {
            p.className = 'is-highlight-line';
          }
          modalMessage.appendChild(p);
        });
        modalMessage.scrollTop = 0;
      }

      this.modalEl.classList.add('is-open');
      this.modalEl.setAttribute('aria-hidden', 'false');
    },

    closeCardModal: function () {
      if (!this.modalEl) return;
      this.modalEl.classList.remove('is-open');
      this.modalEl.setAttribute('aria-hidden', 'true');
      this.modalIdx = -1;

      var activeEls = document.querySelectorAll('.student-card.is-selected, .teacher-centerpiece-card.is-selected');
      activeEls.forEach(function (el) {
        el.classList.remove('is-selected');
      });
    },

    onEnter: function () {},
    onLeave: function () {
      this.closeCardModal();
      var volPopover = document.getElementById('s3-volume-popover');
      if (volPopover) volPopover.classList.remove('is-open');
    }
  };

  // Biến cục bộ dùng trong _buildAllCardsList
  var self;
  var origBuild = Screen3._buildAllCardsList;
  Screen3._buildAllCardsList = function () {
    self = this;
    origBuild.call(this);
  };

  GalaxyApp.Screen3 = Screen3;
})(window);
