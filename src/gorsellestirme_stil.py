"""Ortak grafik stili (renk paleti, yazı tipleri)."""
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
BLUE, ORANGE, AQUA, YELLOW, MAGENTA, GREEN, VIOLET, RED = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647']
TXT, TXT2, GRID = '#191919', '#666666', '#e6e6e6'
SEQ = LinearSegmentedColormap.from_list('seq', ['#eaf2fc', '#9cc3f0', '#257de0', '#0d3f7a'])
plt.rcParams.update({'font.size': 11, 'axes.edgecolor': '#bbbbbb', 'axes.labelcolor': TXT, 'xtick.color': TXT2,
                     'ytick.color': TXT2, 'axes.titlecolor': TXT, 'axes.titleweight': 'bold', 'axes.grid': True,
                     'grid.color': GRID, 'grid.linewidth': 0.8, 'axes.spines.top': False, 'axes.spines.right': False,
                     'figure.dpi': 130, 'savefig.bbox': 'tight', 'legend.frameon': False})

# --- İngilizce grafik üretimi (DM_LANG=en): tüm grafik metinleri çeviri sözlüğünden geçirilir ---
import os as _os, json as _json
_LANG = _os.environ.get('DM_LANG', 'tr')
if _LANG in ('en', 'rec'):
    import matplotlib.text as _mt
    _orig_set_text = _mt.Text.set_text
    if _LANG == 'rec':
        def _set_text(self, s):
            if s is not None and str(s).strip():
                with open('/tmp/dm_texts.txt', 'a', encoding='utf-8') as f: f.write(repr(str(s)) + '\n')
            return _orig_set_text(self, s)
    else:
        _TR = _json.load(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'ceviri_en.json'), encoding='utf-8'))
        _EXACT, _SUB = _TR['exact'], sorted(_TR['sub'].items(), key=lambda kv: -len(kv[0]))
        import re as _re
        _RX = [(_re.compile(a), b) for a, b in _TR.get('regex', [])]
        def _tr(s):
            if s in _EXACT: return _EXACT[s]
            for a, b in _SUB: s = s.replace(a, b)
            for a, b in _RX: s = a.sub(b, s)
            return s
        def _set_text(self, s):
            if s is not None: s = _tr(str(s))
            return _orig_set_text(self, s)
    _mt.Text.set_text = _set_text
