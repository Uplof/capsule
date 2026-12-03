// Capsule: Push tokens.
// Reads this file's Variables (Primitives, Theme, Screen size), turns them into the token files in the
// Capsule repo (tokens/*.json, DTCG format) and hands them to the UI, which opens a pull request on GitHub.

const COLLECTIONS = { 'Primitives': 'primitives', 'Theme': 'theme', 'Screen size': 'screen' };

function hex(c) {
  return '#' + [c.r, c.g, c.b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function px(n) { return (Math.round(n * 100) / 100) + 'px'; }

// Returns { "<file>": { "<dot.path>": { $type, $value } } } for every variable in the three collections.
async function collect() {
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const vars = await figma.variables.getLocalVariablesAsync();
  const byId = {}; for (const v of vars) byId[v.id] = v;
  const files = {};
  for (const c of cols) {
    const kind = COLLECTIONS[c.name]; if (!kind) continue;
    for (const id of c.variableIds) {
      const v = byId[id]; if (!v) continue;
      const parts = v.name.split('/');
      for (const m of c.modes) {
        const file = kind === 'primitives' ? 'primitives'
          : kind === 'theme' ? 'theme/light'
          : 'screen/' + m.name.toLowerCase();
        const raw = v.valuesByMode[m.modeId];
        let tok;
        if (raw && typeof raw === 'object' && raw.type === 'VARIABLE_ALIAS') {
          const target = byId[raw.id];
          tok = { $type: v.resolvedType === 'COLOR' ? 'color' : 'dimension', $value: '{' + target.name.replace(/\//g, '.') + '}' };
        } else if (v.resolvedType === 'COLOR') tok = { $type: 'color', $value: hex(raw) };
        else if (v.resolvedType === 'STRING') tok = { $type: parts[0] === 'font' ? 'fontFamilies' : 'string', $value: raw };
        else if (v.resolvedType === 'FLOAT') tok = parts[1] === 'weight' ? { $type: 'fontWeights', $value: raw } : { $type: 'dimension', $value: px(raw) };
        else continue;
        (files[file] = files[file] || {})[parts.join('.')] = tok;
      }
    }
  }
  return files;
}

figma.showUI(__html__, { width: 460, height: 640, themeColors: false });

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'load') {
    const token = await figma.clientStorage.getAsync('github-token');
    const settings = await figma.clientStorage.getAsync('settings');
    figma.ui.postMessage({ type: 'loaded', token: token || '', settings: settings || {}, files: await collect(), fileName: figma.root.name });
  }
  if (msg.type === 'refresh') figma.ui.postMessage({ type: 'tokens', files: await collect() });
  if (msg.type === 'save-token') await figma.clientStorage.setAsync('github-token', msg.token || '');
  if (msg.type === 'save-settings') await figma.clientStorage.setAsync('settings', msg.settings || {});
  if (msg.type === 'close') figma.closePlugin();
};
