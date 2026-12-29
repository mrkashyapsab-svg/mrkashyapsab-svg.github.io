/* =========================================================
   Harpreet Singh — Portfolio Interactions (jQuery)
   Cross-browser compatible (Chrome, Edge, Firefox, Safari)
   ========================================================= */
(function ($) {
  'use strict';

  $(function () {
    /* ---------- Footer year ---------- */
    $('#footer-year').text(new Date().getFullYear());

    /* ---------- Mobile Navigation ---------- */
    var $navToggle = $('.nav-toggle');
    var $nav = $('#primary-nav');

    $navToggle.on('click', function () {
      var isOpen = $nav.toggleClass('is-open').hasClass('is-open');
      $(this).attr('aria-expanded', isOpen ? 'true' : 'false');
    });

    $nav.find('a').on('click', function () {
      $nav.removeClass('is-open');
      $navToggle.attr('aria-expanded', 'false');
    });

    $(window).on('resize', function () {
      if (window.innerWidth > 820 && $nav.hasClass('is-open')) {
        $nav.removeClass('is-open');
        $navToggle.attr('aria-expanded', 'false');
      }
    });

    /* ---------- Interactive Reconciliation Tabs ---------- */
    $('.ledger-tab').on('click', function () {
      var tab = $(this).data('tab');
      $('.ledger-tab').removeClass('is-active').attr('aria-selected', 'false');
      $(this).addClass('is-active').attr('aria-selected', 'true');

      $('#tab-weekly, #tab-cost').attr('hidden', true).hide();
      var $target = tab === 'weekly' ? $('#tab-weekly') : $('#tab-cost');
      $target.removeAttr('hidden').fadeIn(160);
    });

    /* Cost audit: allow clicking a product row to demonstrate why missing costs block profit */
    $('#product-audit-list li').css('cursor', 'pointer').on('click', function () {
      var $status = $(this).find('.cost-status');
      var hasCost = $(this).attr('data-has-cost') === 'true';
      if (hasCost) {
        $(this).attr('data-has-cost', 'false');
        $status.removeClass('ok').addClass('missing').text('Cost missing');
      } else {
        $(this).attr('data-has-cost', 'true');
        $status.removeClass('missing').addClass('ok').text('Cost recorded');
      }
      var missing = $('#product-audit-list li[data-has-cost="false"]').length;
      var $verdict = $('#audit-verdict');
      if (missing > 0) {
        $verdict.removeClass('is-ok').html(
          '<strong>Verdict: Net profit NOT determinable</strong>' +
          '<span>' + missing + ' of 5 purchase costs are missing. Estimating profit from partial cost data would give a false margin.</span>'
        );
      } else {
        $verdict.addClass('is-ok').html(
          '<strong>Verdict: Cost data complete — margin can be checked</strong>' +
          '<span>All 5 purchase costs are recorded, so net profit can now be calculated against verified revenue.</span>'
        );
      }
    });

    /* ---------- Python Source Code Drawer ---------- */
    $('#toggle-code-btn').on('click', function () {
      var $drawer = $('#expense-code');
      var expanded = $drawer.is(':visible');
      if (expanded) {
        $drawer.slideUp(160);
      } else {
        $drawer.slideDown(160);
      }
      $(this).attr('aria-expanded', expanded ? 'false' : 'true').text(expanded ? 'View Source Code' : 'Hide Source Code');
    });

    /* =========================================================
       jQuery Image Carousel — QA Test Evidence
       ========================================================= */
    var slidesData = [
      {
        title: 'Extension popup renders correctly',
        desc: 'Loaded popup.html as an unpacked Manifest V3 extension. UI controls (problem input, language and task selectors, Solve buttons) render cleanly inside the popup window.',
        expected: 'Popup opens cleanly; empty-input guard prevents solving before setup.',
        observed: 'Popup rendered; guard message “Set your Gemini API key in Settings before solving.” displayed.'
      },
      {
        title: 'API key stored & ready state verified',
        desc: 'Saved the Gemini API key through the extension options page and reloaded the popup to verify persistent storage via chrome.storage.local.',
        expected: 'Popup reloads from storage and switches status indicator to “Ready.”',
        observed: 'Status changed to “Ready.” with green indicator; key persisted after reload.'
      },
      {
        title: 'Problem input & target selection',
        desc: 'Entered a C++ linked-list reversal question and selected target language C++ and task “Solve” to verify input binding.',
        expected: 'Full question text retained; target = C++ and task = Solve selected.',
        observed: 'Question text and selectors matched inputs; status remained “Ready.”'
      },
      {
        title: 'Text problem solved end-to-end',
        desc: 'Clicked Solve and monitored request completion, response rendering, and action-button states.',
        expected: 'Final status “Done.”, non-empty solution output, and enabled Copy Code button.',
        observed: 'Status “Done.”; 2,090 characters returned with approach + code; Copy Code enabled.'
      },
      {
        title: 'Image-input controls validated',
        desc: 'Checked the newly added image attachment interface for supported formats and file-size limit messaging.',
        expected: 'Paste / drop / file-picker controls visible with max 8 MB and format guidance.',
        observed: 'Image dropzone, browse button, and 8 MB / PNG / JPEG / WebP / GIF hints rendered.'
      },
      {
        title: 'Image attachment & preview state',
        desc: 'Attached a generated problem screenshot (image-problem.png, 9.1 KB) with the question textbox left empty to test image-only flow.',
        expected: 'Thumbnail preview and Remove control appear; filename and size shown accurately.',
        observed: 'Preview and Remove rendered; “image-problem.png · 9.1 KB” shown; Ready state active.'
      },
      {
        title: 'Image-only solve succeeds',
        desc: 'Submitted the screenshot without typing a question to verify multimodal image reading through the Gemini API.',
        expected: 'Gemini extracts problem from image alone and returns a valid solution with status “Done.”',
        observed: 'Status “Done.”; 1,858 characters returned; Copy Code enabled. Image-only flow passed.'
      }
    ];

    var $slides = $('#evidence-carousel .carousel-slide');
    var total = $slides.length;
    var current = 0;
    var animating = false;
    var touchStartX = 0;
    var touchEndX = 0;

    // Build dot controls
    var $dotsWrap = $('#carousel-dots');
    for (var i = 0; i < total; i++) {
      $('<button>', {
        type: 'button',
        'class': 'carousel-dot' + (i === 0 ? ' is-active' : ''),
        'data-slide': i,
        role: 'tab',
        'aria-label': 'Show stage ' + (i + 1),
        'aria-selected': i === 0 ? 'true' : 'false'
      }).appendTo($dotsWrap);
    }

    function goToSlide(index) {
      if (index < 0) index = total - 1;
      if (index >= total) index = 0;
      if (index === current || animating) return;
      animating = true;

      $slides.eq(current).stop(true, true).fadeOut(160, function () {
        $slides.eq(index).stop(true, true).fadeIn(200, function () {
          animating = false;
        });
      });

      $('.carousel-slide').removeClass('is-active');
      $slides.eq(index).addClass('is-active');
      current = index;

      $('#slide-stage-label').text('Stage ' + (current + 1) + ' of ' + total);
      $('#slide-title').text(slidesData[current].title);
      $('#slide-desc').text(slidesData[current].desc);
      $('#slide-expected').text(slidesData[current].expected);
      $('#slide-observed').text(slidesData[current].observed);

      $dotsWrap.find('.carousel-dot')
        .removeClass('is-active')
        .attr('aria-selected', 'false')
        .eq(current)
        .addClass('is-active')
        .attr('aria-selected', 'true');
    }

    $('#carousel-prev').on('click', function () { goToSlide(current - 1); });
    $('#carousel-next').on('click', function () { goToSlide(current + 1); });
    $dotsWrap.on('click', '.carousel-dot', function () {
      goToSlide(parseInt($(this).attr('data-slide'), 10));
    });

    // Keyboard navigation when carousel region is in view / focused
    $('#evidence-carousel').attr('tabindex', '0').on('keydown', function (e) {
      var key = e.which || e.keyCode;
      if (key === 37) { e.preventDefault(); goToSlide(current - 1); }      // Left arrow
      else if (key === 39) { e.preventDefault(); goToSlide(current + 1); }  // Right arrow
    });

    // Touch swipe support for mobile
    var viewport = document.querySelector('#evidence-carousel .carousel-viewport');
    if (viewport) {
      viewport.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length) touchStartX = e.touches[0].clientX;
      }, { passive: true });
      viewport.addEventListener('touchend', function (e) {
        if (e.changedTouches && e.changedTouches.length) {
          touchEndX = e.changedTouches[0].clientX;
          var diff = touchStartX - touchEndX;
          if (Math.abs(diff) > 45) {
            if (diff > 0) goToSlide(current + 1);
            else goToSlide(current - 1);
          }
        }
      }, { passive: true });
    }

    /* =========================================================
       jQuery Contact Form — Validation + Email / WhatsApp
       ========================================================= */
    var $form = $('#contact-form');
    var $result = $('#form-result');
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setFieldError(inputId, errId, message) {
      var $input = $('#' + inputId);
      if (message) {
        $input.closest('.form-group').addClass('has-error');
        $input.attr('aria-invalid', 'true');
        $('#' + errId).text(message);
        return false;
      }
      $input.closest('.form-group').removeClass('has-error');
      $input.removeAttr('aria-invalid');
      $('#' + errId).text('');
      return true;
    }

    $('#cf-name').on('input blur', function () {
      var v = $.trim($(this).val());
      if (v.length >= 2) setFieldError('cf-name', 'err-name', '');
    });
    $('#cf-email').on('input blur', function () {
      var v = $.trim($(this).val());
      if (emailPattern.test(v)) setFieldError('cf-email', 'err-email', '');
    });
    $('#cf-message').on('input blur', function () {
      var v = $.trim($(this).val());
      if (v.length >= 10) setFieldError('cf-message', 'err-message', '');
    });

    $form.on('submit', function (e) {
      e.preventDefault();

      var name = $.trim($('#cf-name').val());
      var email = $.trim($('#cf-email').val());
      var subject = $.trim($('#cf-subject').val()) || 'Portfolio enquiry';
      var message = $.trim($('#cf-message').val());

      var okName = setFieldError('cf-name', 'err-name',
        name.length < 2 ? 'Please enter your name (at least 2 characters).' : '');
      var okEmail = setFieldError('cf-email', 'err-email',
        !emailPattern.test(email) ? 'Please enter a valid email address (e.g. name@company.com).' : '');
      var okMsg = setFieldError('cf-message', 'err-message',
        message.length < 10 ? 'Please enter a short message (at least 10 characters).' : '');

      if (!okName || !okEmail || !okMsg) {
        var $firstErr = $form.find('.has-error input, .has-error textarea').first();
        if ($firstErr.length) $firstErr.trigger('focus');
        return;
      }

      var fullBody = 'Hi Harpreet,\n\n' + message + '\n\nBest regards,\n' + name + '\n' + email;
      var mailtoUrl = 'mailto:mr.kashyapsab@gmail.com?subject=' + encodeURIComponent(subject + ' — from ' + name) +
        '&body=' + encodeURIComponent(fullBody);
      var waText = '*New message from portfolio*\nName: ' + name + '\nEmail: ' + email + '\nSubject: ' + subject + '\n\n' + message;
      var waUrl = 'https://wa.me/918284941873?text=' + encodeURIComponent(waText);

      $('#result-email-btn').attr('href', mailtoUrl);
      $('#result-wa-btn').attr('href', waUrl);
      $('#result-summary').text('Choose how you would like to send your message to Harpreet, ' + name + ':');
      $('#copy-feedback').text('');

      $form.slideUp(150, function () {
        $result.slideDown(180);
      });

      $('#result-copy-btn').off('click').on('click', function () {
        var textToCopy = 'To: mr.kashyapsab@gmail.com\nSubject: ' + subject + '\n\n' + fullBody;
        var copied = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(function () {
            $('#copy-feedback').text('Copied! Paste it into email or WhatsApp.');
          }, function () {
            fallbackCopy(textToCopy);
          });
        } else {
          fallbackCopy(textToCopy);
        }
      });
    });

    function fallbackCopy(text) {
      var $ta = $('<textarea>').css({ position: 'fixed', top: '-9999px', left: '-9999px' }).val(text).appendTo('body');
      $ta[0].select();
      try {
        document.execCommand('copy');
        $('#copy-feedback').text('Copied! Paste it into email or WhatsApp.');
      } catch (err) {
        $('#copy-feedback').text('Copy not supported — please use the Email or WhatsApp button.');
      }
      $ta.remove();
    }

    $('#edit-message-btn').on('click', function () {
      $result.slideUp(140, function () {
        $form.slideDown(160);
      });
    });
  });
}(jQuery));
