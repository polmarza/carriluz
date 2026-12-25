// Se carga antes de pintar para que la página no parpadee ni Safari tome el color equivocado en sus barras.
(() => {
  let s = {};
  try {
    s = JSON.parse(localStorage.getItem('carriluz:settings')) || {};
  } catch {}
  const root = document.documentElement;
  const dark = s.theme ? s.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.lamp = s.lamp === false ? 'off' : 'on';
})();
