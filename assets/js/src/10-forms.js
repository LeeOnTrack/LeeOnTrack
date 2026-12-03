  /* 10. APPLICATION & POLICY ACKNOWLEDGEMENT FORMS */
  document.querySelectorAll('.application__check a').forEach(function (link) {
    link.addEventListener('click', function (event) { event.stopPropagation(); });
  });

  const applicationForm = document.getElementById('applicationForm');
  if (applicationForm) {
    const submitBtn = applicationForm.querySelector('.application__submit');
    const statusMsg = document.getElementById('application-status');
    applicationForm.addEventListener('submit', async function (event) {
      const scriptUrl = applicationForm.getAttribute('action');
      if (!scriptUrl || scriptUrl.indexOf('YOUR_APPS_SCRIPT_WEB_APP_URL') !== -1) {
        event.preventDefault();
        showFormError(statusMsg, 'triangle-exclamation',
          'The application backend is being configured. Please email your details directly to ',
          CONFIG.SUPPORT_EMAIL, reducedMotion);
        return;
      }
      if (scriptUrl.indexOf('script.google.com') !== -1) {
        event.preventDefault();
        if (!applicationForm.checkValidity()) { applicationForm.reportValidity(); return; }
        const trap = applicationForm.querySelector('[name="league_ref"]');
        if (trap && trap.value.trim() !== '') { window.location.href = 'thank-you.html'; return; }
        if (submitBtn) {
          submitBtn.disabled = true;
          setButtonContent(submitBtn, 'Submitting Application...', { trailingIcon: 'spinner' });
        }
        if (statusMsg) statusMsg.hidden = true;
        try {
          const params = new URLSearchParams();
          for (const [k, v] of new FormData(applicationForm).entries()) params.append(k, v);
          const cb = applicationForm.querySelector('[name="Active Membership Policy"], #activeMembershipPolicy');
          if (cb && cb.checked) {
            if (!params.has('Active Membership Policy')) params.append('Active Membership Policy', 'on');
            if (!params.has('activeMembershipPolicy')) params.append('activeMembershipPolicy', 'on');
          }
          await fetch(scriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
            body: params.toString(),
            mode: 'no-cors'
          });
          window.location.href = 'thank-you.html';
        } catch (err) {
          console.error('Submission failed:', err);
          if (submitBtn) {
            submitBtn.disabled = false;
            setButtonContent(submitBtn, 'SUBMIT APPLICATION', { trailingIcon: 'paper-plane' });
          }
          showFormError(statusMsg, 'circle-exclamation',
            'Something went wrong submitting your application. Please check your connection or email your details directly to ',
            CONFIG.SUPPORT_EMAIL, reducedMotion);
        }
      }
    });
  }

  const policyAckForm = document.getElementById('policyAckForm');
  if (policyAckForm) {
    const submitBtn = policyAckForm.querySelector('#submitBtn') || policyAckForm.querySelector('.application__submit');
    const statusMsg = document.getElementById('acknowledgement-status');
    const successCard = document.getElementById('acknowledgementSuccess');
    const confirmedDriverSpan = document.getElementById('confirmedDriverName');
    policyAckForm.addEventListener('submit', async function (event) {
      const scriptUrl = policyAckForm.getAttribute('action');
      if (!scriptUrl || scriptUrl.indexOf('YOUR_APPS_SCRIPT_WEB_APP_URL') !== -1) {
        event.preventDefault();
        showFormError(statusMsg, 'triangle-exclamation',
          'The acknowledgement backend is being configured. Please confirm directly to ',
          CONFIG.SUPPORT_EMAIL, reducedMotion);
        return;
      }
      if (scriptUrl.indexOf('script.google.com') !== -1) {
        event.preventDefault();
        if (!policyAckForm.checkValidity()) { policyAckForm.reportValidity(); return; }
        const trap = policyAckForm.querySelector('[name="league_ref"]');
        if (trap && trap.value.trim() !== '') {
          policyAckForm.hidden = true;
          if (successCard) successCard.hidden = false;
          return;
        }
        const driverInput = policyAckForm.querySelector('#driverName');
        const driverName = driverInput ? driverInput.value.trim() : 'Driver';
        if (submitBtn) {
          submitBtn.disabled = true;
          setButtonContent(submitBtn, 'Recording Confirmation...', { trailingIcon: 'spinner' });
        }
        if (statusMsg) statusMsg.hidden = true;
        try {
          const params = new URLSearchParams();
          for (const [k, v] of new FormData(policyAckForm).entries()) params.append(k, v);
          if (!params.has('Active Membership Policy')) params.append('Active Membership Policy', 'on');
          await fetch(scriptUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
            body: params.toString(),
            mode: 'no-cors'
          });
          policyAckForm.hidden = true;
          if (confirmedDriverSpan) confirmedDriverSpan.textContent = driverName;
          if (successCard) {
            successCard.hidden = false;
            successCard.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
          }
        } catch (err) {
          console.error('Acknowledgement failed:', err);
          if (submitBtn) {
            submitBtn.disabled = false;
            setButtonContent(submitBtn, 'CONFIRM POLICY ACCEPTANCE', { trailingIcon: 'check' });
          }
          showFormError(statusMsg, 'circle-exclamation',
            'Something went wrong recording your acknowledgement. Please check your connection or contact Lee and Naven directly.',
            null, reducedMotion);
        }
      }
    });
  }
