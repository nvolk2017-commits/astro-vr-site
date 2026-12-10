// Пак «scenes» (раздел «Сцены на GSAP»): готовые сцены из scene-snippets.js как блоки «Сцена с кодом».
// Каждый пункт — копия misc.scene с уже вставленным html, css, js и minHeight сцены.
// Поля, render, css и reload берутся у определения misc.scene (импорт из misc.js), не копируются.
// После вставки пользователь правит код в тех же трёх полях панели «Контент».

import miscPack from './misc.js';
import snippets from './scene-snippets.js';

const sceneBase = miscPack.find((d) => d && d.type === 'misc.scene');

const scenes = snippets.map((s) => ({
  type: `scene.${s.id}`,
  name: s.name,
  category: 'scenes',
  keywords: ['сцена', 'gsap', 'анимация', 'код', s.name.toLowerCase()],
  reload: sceneBase.reload,
  defaults: () => ({
    html: s.html,
    css: s.css,
    js: s.js,
    minHeight: s.minHeight,
  }),
  boxDefaults: { padTop: 0, padBottom: 0 },
  fields: sceneBase.fields,
  render: sceneBase.render,
  css: sceneBase.css,
}));

export default scenes;
