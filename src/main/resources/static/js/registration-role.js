(() => {
  const role = document.getElementById('registrationRole');
  if (!role) return;
  const title = document.getElementById('registrationTitle');
  const description = document.getElementById('registrationDescription');
  const submit = document.getElementById('registrationSubmit');
  function sync() {
    const vendor = role.value === 'VENDOR';
    title.textContent = vendor ? 'Vendor registration' : 'Customer registration';
    description.textContent = vendor ? 'Create your account and start selling fresh produce locally.' : 'Create your account to shop from local vendors.';
    submit.textContent = vendor ? 'Create vendor account' : 'Create customer account';
    const url = new URL(window.location.href);
    url.searchParams.set('role', role.value);
    if (url.href !== window.location.href) history.replaceState(history.state, '', url);
  }
  role.addEventListener('change', sync);
  sync();
})();
