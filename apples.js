/* ============================================================
   平安夜 · 星愿苹果 — 苹果数据与 SVG 立绘
   稀有度越高，苹果周围的光环、羽翼、王冠、星光与纹饰越华丽。
   ============================================================ */
(function (global) {
  'use strict';

  const BODY = 'M200 151 C226 119 289 131 303 193 C317 257 270 330 200 341 C130 330 83 257 97 193 C111 131 174 119 200 151 Z';
  const STAR = 'M0 -13 C1.6 -3.2 3.2 -1.6 13 0 C3.2 1.6 1.6 3.2 0 13 C-1.6 3.2 -3.2 1.6 -13 0 C-3.2 -1.6 -1.6 -3.2 0 -13 Z';

  const RARITY_META = {
    R: {
      label: 'R', name: '微光', rate: 0.60, dup: 20, color: '#a9d4f7',
      blurb: '朴素而清甜，是每个平安夜最开始的祝福。'
    },
    SR: {
      label: 'SR', name: '流光', rate: 0.28, dup: 50, color: '#7fe9d3',
      blurb: '霜花与灯火落在果皮上，愿望开始发光。'
    },
    SSR: {
      label: 'SSR', name: '星辉', rate: 0.10, dup: 200, color: '#ffd071',
      blurb: '羽翼与王冠认出了它，雪夜也为它让路。'
    },
    UR: {
      label: 'UR', name: '圣辉', rate: 0.02, dup: 800, color: '#ffd8b0',
      blurb: '只在平安夜零点降临的奇迹，整个冬天都在等它。'
    }
  };
  const RARITY_ORDER = ['UR', 'SSR', 'SR', 'R'];
  const FEATURED_ID = 'wishgold';

  const DEFAULT_PALETTE = {
    light: '#ffd2bf', main: '#dc3a41', dark: '#68101f', glow: '#ff8a7b',
    leaf: '#a7d475', leafDark: '#2e693c', stem: '#5c3a22', accent: '#ffe4cf',
    metalLight: '#fff3d7', metalMain: '#e7bc6e', metalDark: '#946333',
    wingA: '#ffe6bd', wingB: '#c48a4e',
    ribbon: '#a71f31', ribbonDark: '#5c0f1c'
  };

  const make = (def) => ({
    wingStyle: 'none',
    crown: 'none',
    snowcap: false,
    ...def,
    palette: { ...DEFAULT_PALETTE, ...(def.palette || {}) }
  });

  /* 编号按稀有度从低到高排列，图鉴则按 UR → R 展示 */
  const APPLES = [
    /* ───────────── R · 微光（20 种） ───────────── */
    make({
      id: 'fuji', no: 1, name: '红富士·初雪', rarity: 'R', title: '初雪之甜', motif: 'fuji',
      desc: '雪落之前，先咬下一口清脆的甜。平安夜的雪，也因此有了果香。',
      palette: { light: '#ffc6b3', main: '#e03a40', dark: '#6a0f1d', glow: '#ff7e73', accent: '#ffe3cc' }
    }),
    make({
      id: 'green', no: 2, name: '青苹·晨露', rarity: 'R', title: '晨露之息', motif: 'green',
      desc: '冬天的清晨藏在果皮上，一碰，就滚落成一颗小小的星。',
      palette: {
        light: '#ecf8b4', main: '#8dcc4e', dark: '#35612f', glow: '#c8ff85',
        leaf: '#c4e985', leafDark: '#4c883b', stem: '#6a4926', accent: '#f3ffd1'
      }
    }),
    make({
      id: 'honey', no: 3, name: '蜜脆·暖阳', rarity: 'R', title: '暖阳之蜜', motif: 'honey',
      desc: '把十二月的晚霞酿进果肉里，每一口都是迟到的晴天。',
      palette: {
        light: '#ffe8a8', main: '#efb043', dark: '#7b4718', glow: '#ffd376',
        leaf: '#d2e284', leafDark: '#5e7d34', stem: '#6f4727', accent: '#fff5ce'
      }
    }),
    make({
      id: 'ruby', no: 4, name: '红玉·晚风', rarity: 'R', title: '晚风之诺', motif: 'ruby',
      desc: '深红的果皮映着烛火，像一封没有署名的情书，被晚风放在窗台。',
      palette: {
        light: '#ffb0a8', main: '#bc1e3c', dark: '#4a0a1f', glow: '#ff6c80',
        leaf: '#93c471', leafDark: '#2d5e39', stem: '#57341f', accent: '#ffd9cd'
      }
    }),
    make({
      id: 'marshal', no: 5, name: '黄元帅·落霞', rarity: 'R', title: '落霞之约', motif: 'honey',
      desc: '落日把最后一层金红披在果皮上，像平安夜提前点亮的灯。',
      palette: {
        light: '#ffe9a8', main: '#e8a035', dark: '#7d3f1d', glow: '#ffbd73',
        leaf: '#d6d488', leafDark: '#6a7833', stem: '#704423', accent: '#fff2c7'
      }
    }),
    make({
      id: 'aomori', no: 6, name: '青森·月白', rarity: 'R', title: '月白清辉', motif: 'green',
      desc: '青色的果皮上覆着一层月光，清冷，却把甜藏得很深。',
      palette: {
        light: '#f2ffe0', main: '#b8d97b', dark: '#55733f', glow: '#e4ffb8',
        leaf: '#cbe6a3', leafDark: '#58744c', stem: '#6a5138', accent: '#fbffe9'
      }
    }),
    make({
      id: 'creamfuji', no: 7, name: '奶油富士·微甜', rarity: 'R', title: '微甜初雪', motif: 'honey',
      desc: '奶油色的果肉像刚落下的雪，轻轻一口，就把冬天含化了。',
      palette: {
        light: '#fff3e2', main: '#f0c7a8', dark: '#996e5b', glow: '#ffe6d1',
        leaf: '#c8ddb1', leafDark: '#587249', stem: '#6e513e', accent: '#fffaf2'
      }
    }),
    make({
      id: 'roseletter', no: 8, name: '玫瑰红·情书', rarity: 'R', title: '未寄的信', motif: 'honey',
      desc: '果皮泛着玫瑰色的潮红，像一封写了很久、却没敢寄出的信。',
      palette: {
        light: '#ffd2d9', main: '#d64a62', dark: '#6a1832', glow: '#ff9ab0',
        leaf: '#9fcf8a', leafDark: '#3e6c4d', stem: '#5f372a', accent: '#ffe5ea'
      }
    }),
    make({
      id: 'peachsnow', no: 9, name: '蜜桃·粉雪', rarity: 'R', title: '粉雪之吻', motif: 'honey',
      desc: '一口咬下，是蜜桃般柔软的甜，和落在鼻尖的一小片粉雪。',
      palette: {
        light: '#ffe6dd', main: '#f08a77', dark: '#8d3c47', glow: '#ffc2ae',
        leaf: '#b8d698', leafDark: '#58754a', stem: '#664534', accent: '#fff2eb'
      }
    }),
    make({
      id: 'lime', no: 10, name: '青柠·冰雨', rarity: 'R', title: '冰雨之息', motif: 'green',
      desc: '青柠色的酸意在舌尖炸开，像冬雨敲在窗上，清脆又清醒。',
      palette: {
        light: '#f6ffd0', main: '#b7dc4e', dark: '#3d682f', glow: '#e1ff8a',
        leaf: '#d3ea9c', leafDark: '#638640', stem: '#5f4a2b', accent: '#fcffdd'
      }
    }),
    make({
      id: 'brownsugar', no: 11, name: '黑糖·冬夜', rarity: 'R', title: '冬夜炉火', motif: 'ruby',
      desc: '焦糖色的果皮裹着黑糖香，让冬夜的小屋多了一盏暖灯。',
      palette: {
        light: '#ffd9a8', main: '#a96432', dark: '#3d1d11', glow: '#ffb46e',
        leaf: '#b9d184', leafDark: '#4e6b36', stem: '#4a2b1c', accent: '#ffe7c6'
      }
    }),
    make({
      id: 'snowpear', no: 12, name: '雪梨·月霜', rarity: 'R', title: '月霜浅梦', motif: 'green',
      desc: '雪梨般的清甜覆着银白月霜，是冬夜里最安静的一点光。',
      palette: {
        light: '#fffdf0', main: '#e6dcae', dark: '#8a7d57', glow: '#fff4c4',
        leaf: '#c7d6a7', leafDark: '#67724e', stem: '#6d5c46', accent: '#fffdf5'
      }
    }),
    make({
      id: 'pomegranate', no: 13, name: '石榴红·灯火', rarity: 'R', title: '万家灯火', motif: 'ruby',
      desc: '红得像窗内透出的灯火，一颗一颗，都是平安夜里团圆的味道。',
      palette: {
        light: '#ffb28b', main: '#cd2929', dark: '#4f0d1a', glow: '#ff825e',
        leaf: '#97c17a', leafDark: '#365e3c', stem: '#583020', accent: '#ffd9c4'
      }
    }),
    make({
      id: 'lemon', no: 14, name: '柠檬黄·晴空', rarity: 'R', title: '晴空一角', motif: 'honey',
      desc: '明亮的柠檬黄像冬日放晴的天空，把好心情藏进了果肉。',
      palette: {
        light: '#fffbd0', main: '#f7d84a', dark: '#8c6a1f', glow: '#fff08a',
        leaf: '#bfe07d', leafDark: '#5d7d37', stem: '#6f5326', accent: '#fffde6'
      }
    }),
    make({
      id: 'grape', no: 15, name: '葡萄紫·暮色', rarity: 'R', title: '暮色私语', motif: 'ruby',
      desc: '暮色沉入果皮，酿出一口微醺的紫，像夜晚说了一半的情话。',
      palette: {
        light: '#e3c8ff', main: '#8d54c7', dark: '#32204f', glow: '#c9a1ff',
        leaf: '#bdd39b', leafDark: '#4f6e44', stem: '#4f3a50', accent: '#f3e2ff'
      }
    }),
    make({
      id: 'plumgreen', no: 16, name: '青梅·细雨', rarity: 'R', title: '细雨青梅', motif: 'green',
      desc: '青梅的酸涩混着细雨，像少年时没说出口的心事，干净又明亮。',
      palette: {
        light: '#ebfbd6', main: '#a7cf78', dark: '#3f6145', glow: '#d1ff9e',
        leaf: '#b9d68f', leafDark: '#4a6a47', stem: '#5f4b31', accent: '#f6ffe4'
      }
    }),
    make({
      id: 'blueberry', no: 17, name: '蓝莓·星夜', rarity: 'R', title: '星夜小调', motif: 'honey',
      desc: '蓝紫色的果皮像一小块夜空，星星还没落下，甜已经先到了。',
      palette: {
        light: '#c9d4ff', main: '#4c5fc4', dark: '#1a2055', glow: '#91a6ff',
        leaf: '#9fc8b0', leafDark: '#345b52', stem: '#3f3a54', accent: '#e4ebff'
      }
    }),
    make({
      id: 'persimmon', no: 18, name: '柿子红·霜降', rarity: 'R', title: '霜降之甜', motif: 'honey',
      desc: '霜降后的柿子红得热烈，像冬天写给你的一封暖色来信。',
      palette: {
        light: '#ffd0a1', main: '#e5672e', dark: '#6a2414', glow: '#ffa35e',
        leaf: '#c5d18a', leafDark: '#5d6d38', stem: '#5e3c22', accent: '#ffe9cf'
      }
    }),
    make({
      id: 'champagne', no: 19, name: '香槟金·晨曦', rarity: 'R', title: '晨曦微光', motif: 'honey',
      desc: '香槟色的晨光落在果皮上，让平安夜也生出新年的期待。',
      palette: {
        light: '#fff4d4', main: '#e8c58f', dark: '#85633c', glow: '#ffe1a6',
        leaf: '#cbd4a0', leafDark: '#656a4a', stem: '#6e5639', accent: '#fff9ea'
      }
    }),
    make({
      id: 'cherry', no: 20, name: '樱桃红·心动', rarity: 'R', title: '怦然心动', motif: 'ruby',
      desc: '小小的红苹果像一颗怦怦跳动的心，让这个平安夜有了想念的人。',
      palette: {
        light: '#ffc2c9', main: '#df344f', dark: '#641126', glow: '#ff8196',
        leaf: '#a3cf7c', leafDark: '#396541', stem: '#5d3324', accent: '#ffe3e8'
      }
    }),

    /* ───────────── SR · 流光（16 种） ───────────── */
    make({
      id: 'candy', no: 21, name: '星糖苹果', rarity: 'SR', title: '糖衣星屑', motif: 'candy',
      desc: '琥珀色的糖衣裹住一整夜的心跳，咬下去，是星星碎裂的声音。',
      palette: {
        light: '#ffce88', main: '#d84b36', dark: '#5e151c', glow: '#ffac5d',
        leaf: '#b8d77f', leafDark: '#426d38', stem: '#8a5a36', accent: '#fff1cc',
        ribbon: '#a91f34', ribbonDark: '#5c0f1c'
      }
    }),
    make({
      id: 'frostbell', no: 22, name: '霜铃苹果', rarity: 'SR', title: '霜夜铃音', motif: 'frostbell', snowcap: true,
      desc: '银霜在果皮上写下六角形的诗，风一过，便有细小的铃音。',
      palette: {
        light: '#eefcff', main: '#9bcfeb', dark: '#3d5d85', glow: '#bdeeff',
        leaf: '#cde4f2', leafDark: '#55738f', stem: '#6a5848', accent: '#ffffff',
        metalLight: '#ffffff', metalMain: '#c6e6fb', metalDark: '#6e97c4',
        ribbon: '#3f6fae', ribbonDark: '#1a3265', wingA: '#f3fcff', wingB: '#79b3e2'
      }
    }),
    make({
      id: 'velvet', no: 23, name: '绒雪苹果', rarity: 'SR', title: '白夜绒雪', motif: 'velvet', snowcap: true,
      desc: '用一场初雪包住苹果，也包住那些不好意思说出口的愿望。',
      palette: {
        light: '#fff6f5', main: '#f0b7c4', dark: '#92556d', glow: '#ffc8db',
        leaf: '#d8c7a9', leafDark: '#8a7050', stem: '#6f4d38', accent: '#ffffff',
        metalLight: '#fff6f0', metalMain: '#e9c3c9', metalDark: '#9d7280',
        ribbon: '#c64f77', ribbonDark: '#792846', wingA: '#fff2f6', wingB: '#d696b1'
      }
    }),
    make({
      id: 'amber', no: 24, name: '灯火苹果', rarity: 'SR', title: '琥珀灯火', motif: 'amber',
      desc: '暖黄的灯火被封存在透明的果肉里，握在掌心，就像握住一间小屋。',
      palette: {
        light: '#ffecad', main: '#e09b34', dark: '#69370f', glow: '#ffcb5e',
        leaf: '#e8cf7d', leafDark: '#82642a', stem: '#6c4524', accent: '#fff3c6',
        metalLight: '#fff7dc', metalMain: '#edbe6c', metalDark: '#9d6a2f',
        ribbon: '#b72c2f', ribbonDark: '#61101a', wingA: '#fff1bf', wingB: '#d6933f'
      }
    }),
    make({
      id: 'caramel', no: 25, name: '焦糖雪顶', rarity: 'SR', title: '甜梦初醒', motif: 'caramel', snowcap: true,
      desc: '焦糖在果皮上慢慢冷却，凝成一层脆脆的琥珀色梦。咬开时，甜先于雪抵达。',
      palette: {
        light: '#ffe4b0', main: '#c67b3a', dark: '#4f2714', glow: '#ffbf70',
        leaf: '#cdd38b', leafDark: '#5e6335', stem: '#5f3c22', accent: '#fff0cc'
      }
    }),
    make({
      id: 'silverbell', no: 26, name: '银月雪铃', rarity: 'SR', title: '月下铃歌', motif: 'frostbell', snowcap: true,
      desc: '银色的雪铃在月下轻响，声音很轻，却让整片雪地都听见了。',
      palette: {
        light: '#f9fdff', main: '#c8d9ed', dark: '#5b708f', glow: '#e6f4ff',
        leaf: '#dce7f2', leafDark: '#6e8198', stem: '#6a5a4d', accent: '#ffffff',
        metalLight: '#ffffff', metalMain: '#d2e4f6', metalDark: '#7189a8',
        wingA: '#f4fbff', wingB: '#8fa8c4'
      }
    }),
    make({
      id: 'redvelvet', no: 27, name: '红丝绒', rarity: 'SR', title: '午夜绒光', motif: 'velvet',
      desc: '深红果皮像午夜剧场的丝绒幕布，一掀开，就是一场只为你演的梦。',
      palette: {
        light: '#ffb9c4', main: '#a51f3f', dark: '#3e081c', glow: '#ff6f8f',
        leaf: '#a7c884', leafDark: '#3f5d3f', stem: '#4f2a27', accent: '#ffe4eb',
        ribbon: '#b62a48', ribbonDark: '#5a0e23'
      }
    }),
    make({
      id: 'osmanthus', no: 28, name: '金桂蜜露', rarity: 'SR', title: '月宫桂雨', motif: 'flower',
      desc: '金色桂花落在蜜色的果皮上，像月亮不小心打翻了一罐秋天。',
      palette: {
        light: '#fff1c1', main: '#e7b552', dark: '#7b5321', glow: '#ffd77d',
        leaf: '#c6d594', leafDark: '#5f6b3c', stem: '#6c4f2c', accent: '#fff7da'
      }
    }),
    make({
      id: 'berry', no: 29, name: '莓果雪崩', rarity: 'SR', title: '酸甜心事', motif: 'berry', snowcap: true,
      desc: '树莓与草莓的酸甜在果皮上挤挤挨挨，像平安夜里藏不住的心事。',
      palette: {
        light: '#ffd3e4', main: '#d63e75', dark: '#5f133a', glow: '#ff8db9',
        leaf: '#9dce8d', leafDark: '#3e6b47', stem: '#5a3630', accent: '#ffe6f1',
        ribbon: '#b3265f', ribbonDark: '#57112f'
      }
    }),
    make({
      id: 'mint', no: 30, name: '薄荷星云', rarity: 'SR', title: '清冽星云', motif: 'mint', snowcap: true,
      desc: '薄荷色的冷光在果皮上旋转，像一口深呼吸后看见的星空。',
      palette: {
        light: '#d9fff4', main: '#55c7b0', dark: '#1a4a55', glow: '#8dffe2',
        leaf: '#b6f4dd', leafDark: '#3c7e75', stem: '#5d4a3a', accent: '#f2fffb',
        wingA: '#d6fff5', wingB: '#3fa999'
      }
    }),
    make({
      id: 'whitemist', no: 31, name: '白茶初雪', rarity: 'SR', title: '雪落无声', motif: 'velvet', snowcap: true,
      desc: '白茶色的果皮上覆着细雪，安静得像平安夜零点前的那一分钟。',
      palette: {
        light: '#fffef6', main: '#e6dcc3', dark: '#897b62', glow: '#fff2d2',
        leaf: '#cbd8b7', leafDark: '#6b7a5f', stem: '#695b4a', accent: '#fffdf7',
        ribbon: '#b9a77b', ribbonDark: '#625538'
      }
    }),
    make({
      id: 'mulled', no: 32, name: '热红酒', rarity: 'SR', title: '炉火微醺', motif: 'mulled',
      desc: '丁香、橙皮与红酒在炉火上慢煮，果香把冬夜的寒意都熏软了。',
      palette: {
        light: '#ffb58c', main: '#962c36', dark: '#310e19', glow: '#ff8b5e',
        leaf: '#b4c990', leafDark: '#4f6043', stem: '#5b3a2f', accent: '#ffe0c2'
      }
    }),
    make({
      id: 'jade', no: 33, name: '青提琉璃', rarity: 'SR', title: '流光碎影', motif: 'amber',
      desc: '青提色的果肉里封着一小汪绿光，轻轻摇晃，就碎成满掌星影。',
      palette: {
        light: '#e6ffd2', main: '#8bd166', dark: '#2f5f33', glow: '#ccffa0',
        leaf: '#b8e398', leafDark: '#4d7647', stem: '#5d4a2f', accent: '#f3ffe8'
      }
    }),
    make({
      id: 'cedar', no: 34, name: '雪松琥珀', rarity: 'SR', title: '林间琥珀', motif: 'amber',
      desc: '雪松气息与琥珀色的甜一起落下，像走进一间点着壁炉的林间木屋。',
      palette: {
        light: '#ffe9b6', main: '#b98a45', dark: '#3d2c1d', glow: '#ffd18c',
        leaf: '#9cad78', leafDark: '#3f4e33', stem: '#4d3626', accent: '#fff0d2'
      }
    }),
    make({
      id: 'cream', no: 35, name: '奶霜星屑', rarity: 'SR', title: '柔软星夜', motif: 'caramel', snowcap: true,
      desc: '奶霜像云一样盖在苹果上，星星碎屑落在指尖，甜得毫无防备。',
      palette: {
        light: '#fff8f0', main: '#f2d8c4', dark: '#a07662', glow: '#ffead3',
        leaf: '#d7d0ae', leafDark: '#7c7454', stem: '#6c5140', accent: '#ffffff'
      }
    }),
    make({
      id: 'maple', no: 36, name: '红枫糖心', rarity: 'SR', title: '秋日回声', motif: 'maple', snowcap: true,
      desc: '枫叶的红在果皮上留下回响，糖心像秋天最后的拥抱。',
      palette: {
        light: '#ffcb9d', main: '#d24c2f', dark: '#56131b', glow: '#ffa066',
        leaf: '#e4c06d', leafDark: '#7a592d', stem: '#5a3923', accent: '#ffe8c8'
      }
    }),

    /* ───────────── SSR · 星辉（10 种） ───────────── */
    make({
      id: 'aurora', no: 37, name: '极光苹果', rarity: 'SSR', title: '翡翠极光', motif: 'aurora', snowcap: true,
      wingStyle: 'feather', crown: 'tiara',
      desc: '极夜降下绿色的帷幕，只有被星光选中的人，才能接住这一枚翡翠。',
      palette: {
        light: '#d8ffe2', main: '#2fae88', dark: '#063b43', glow: '#5affd1',
        leaf: '#bcffe4', leafDark: '#1d8272', stem: '#4e3c29', accent: '#c9ffe9',
        ribbon: '#127a71', ribbonDark: '#063e3c', wingA: '#89f8d1', wingB: '#0c746f'
      }
    }),
    make({
      id: 'ice', no: 38, name: '冰晶苹果', rarity: 'SSR', title: '霜冠之心', motif: 'ice', snowcap: true,
      wingStyle: 'shard', crown: 'icecrown',
      desc: '千年不化的雪凝成冠冕。它不融化，只为一颗真心停留。',
      palette: {
        light: '#f4fdff', main: '#8fd5f3', dark: '#284a8b', glow: '#a9eeff',
        leaf: '#d8f6ff', leafDark: '#5d8fc4', stem: '#6f5b4c', accent: '#ffffff',
        metalLight: '#f8feff', metalMain: '#b9e5ff', metalDark: '#5b90ca',
        ribbon: '#3c6fbd', ribbonDark: '#1b326b', wingA: '#effcff', wingB: '#6ba9e7'
      }
    }),
    make({
      id: 'bell', no: 39, name: '金铃苹果', rarity: 'SSR', title: '圣咏金铃', motif: 'bell',
      wingStyle: 'feather', crown: 'tiara',
      desc: '金铃摇响的瞬间，整座雪镇都听见了同一个愿望。',
      palette: {
        light: '#fff4c2', main: '#eab44a', dark: '#6f4015', glow: '#ffd874',
        leaf: '#e4d387', leafDark: '#7f6329', stem: '#6d4521', accent: '#fff6d5',
        ribbon: '#a71f31', ribbonDark: '#5c0f1c', wingA: '#ffe7a8', wingB: '#b67b3d'
      }
    }),
    make({
      id: 'moon', no: 40, name: '绯月苹果', rarity: 'SSR', title: '夜宴绯月', motif: 'moon',
      wingStyle: 'feather', crown: 'tiara',
      desc: '绯红的月亮升起时，平安夜才真正开始。它把整场夜宴藏进一枚果实。',
      palette: {
        light: '#ffb9d4', main: '#9f2468', dark: '#26103c', glow: '#ff76b8',
        leaf: '#e0a6c8', leafDark: '#5d2e66', stem: '#4a2a3c', accent: '#ffd4e7',
        metalLight: '#fff0d2', metalMain: '#edc278', metalDark: '#8d5a42',
        ribbon: '#6f2b86', ribbonDark: '#2a0f3f', wingA: '#ce4a9a', wingB: '#35124f'
      }
    }),
    make({
      id: 'silverwing', no: 41, name: '银翼苹果', rarity: 'SSR', title: '银翼夜曲', motif: 'aurora', snowcap: true,
      wingStyle: 'feather', crown: 'tiara',
      desc: '银色的羽翼在极夜里展开，每一根羽毛都映着雪与星的光。它飞过的地方，夜色都变得温柔。',
      palette: {
        light: '#f8fcff', main: '#a9c3e8', dark: '#2a3f6b', glow: '#d9ecff',
        leaf: '#d8e8f8', leafDark: '#62799f', stem: '#5c4a3e', accent: '#ffffff',
        metalLight: '#ffffff', metalMain: '#d6e4f7', metalDark: '#7489ab',
        ribbon: '#315b9e', ribbonDark: '#152b54', wingA: '#f0f8ff', wingB: '#6f93cf'
      }
    }),
    make({
      id: 'holly', no: 42, name: '冬青圣果', rarity: 'SSR', title: '圣夜星火', motif: 'holly', snowcap: true,
      wingStyle: 'feather', crown: 'hollycrown',
      desc: '冬青叶托着红果，在雪夜里燃起一簇不灭的星火。平安夜的门楣上，总该有它。',
      palette: {
        light: '#dcffd6', main: '#1f8a56', dark: '#06382d', glow: '#ffcf6b',
        leaf: '#e7d99a', leafDark: '#806523', stem: '#4a3120', accent: '#fff2ce',
        metalLight: '#fff8df', metalMain: '#ecc574', metalDark: '#91602e',
        ribbon: '#b52132', ribbonDark: '#590c19', wingA: '#f2e4b0', wingB: '#1f7a51'
      }
    }),
    make({
      id: 'amethyst', no: 43, name: '紫晶苹果', rarity: 'SSR', title: '紫夜幻想', motif: 'gem',
      wingStyle: 'shard', crown: 'galaxycrown',
      desc: '紫水晶般的果肉折射着碎光，像把一场华丽的夜梦封存在了果核里。',
      palette: {
        light: '#f5dcff', main: '#8138cb', dark: '#281144', glow: '#d3a6ff',
        leaf: '#c2c2e6', leafDark: '#4f4c7a', stem: '#4d3a5b', accent: '#f8eaff',
        metalLight: '#fff4ff', metalMain: '#e5c5ff', metalDark: '#8461b8',
        ribbon: '#5e2b9a', ribbonDark: '#2a124d', wingA: '#f0ddff', wingB: '#6c35b8'
      }
    }),
    make({
      id: 'tangerine', no: 44, name: '暖橘苹果', rarity: 'SSR', title: '暖冬橘光', motif: 'bell',
      wingStyle: 'feather', crown: 'tiara',
      desc: '蜜橘色的果皮裹着暖光，像冬夜里一盏小小壁灯，把归途照得很近。',
      palette: {
        light: '#ffe0b0', main: '#ef8a36', dark: '#6d3513', glow: '#ffbe6a',
        leaf: '#d6d28c', leafDark: '#71652e', stem: '#614221', accent: '#fff3da',
        metalLight: '#fff7e6', metalMain: '#f3d29a', metalDark: '#a16d37',
        ribbon: '#a72231', ribbonDark: '#5b0e1a', wingA: '#ffe7bd', wingB: '#cf7d35'
      }
    }),
    make({
      id: 'galaxy', no: 45, name: '银河苹果', rarity: 'SSR', title: '银河织梦', motif: 'galaxy',
      wingStyle: 'shard', crown: 'galaxycrown',
      desc: '星屑在深蓝的果皮里缓慢旋转，像有人把银河折成一颗苹果，放进你的掌心。',
      palette: {
        light: '#d8e2ff', main: '#4454b9', dark: '#0c103c', glow: '#9dafff',
        leaf: '#b6cdf5', leafDark: '#40548f', stem: '#3a3354', accent: '#edf2ff',
        metalLight: '#f7f9ff', metalMain: '#bed0f5', metalDark: '#6179b6',
        ribbon: '#31489e', ribbonDark: '#10194d', wingA: '#e6f0ff', wingB: '#4b5bc7'
      }
    }),
    make({
      id: 'polar', no: 46, name: '极昼苹果', rarity: 'SSR', title: '白夜颂歌', motif: 'aurora', snowcap: true,
      wingStyle: 'feather', crown: 'icecrown',
      desc: '极昼降临前的最后一缕雪光凝成白金色的果实，它一出现，长夜便有了尽头。',
      palette: {
        light: '#fffef2', main: '#e8d7ad', dark: '#837052', glow: '#fff1c2',
        leaf: '#f0e8c4', leafDark: '#8d7a4e', stem: '#6a553d', accent: '#fffdf2',
        metalLight: '#fffdf3', metalMain: '#f1dfb1', metalDark: '#9d814d',
        ribbon: '#a88947', ribbonDark: '#594522', wingA: '#fff9e7', wingB: '#cdb886'
      }
    }),

    /* ───────────── UR · 圣辉（4 种） ───────────── */
    make({
      id: 'wishgold', no: 47, name: '星愿金苹果', rarity: 'UR', title: '圣诞奇迹', motif: 'wishgold', snowcap: true,
      wingStyle: 'feather', crown: 'starcrown',
      desc: '传说中，它只在平安夜零点的钟声里出现。捧着它的人，会被整个冬天温柔以待。',
      palette: {
        light: '#fff5c4', main: '#e9a234', dark: '#771c2a', glow: '#ffd56d',
        leaf: '#f5e8a8', leafDark: '#8d6a2b', stem: '#6b4020', accent: '#fffbe8',
        metalLight: '#fffbea', metalMain: '#f6cf7b', metalDark: '#b0742f',
        ribbon: '#b51f31', ribbonDark: '#5c0f1c', wingA: '#fff4c9', wingB: '#d99045'
      }
    }),
    make({
      id: 'night', no: 48, name: '极夜圣果', rarity: 'UR', title: '永夜之心', motif: 'night', snowcap: true,
      wingStyle: 'shard', crown: 'mooncrown',
      desc: '把一整片极夜收进果核，星河在果肉里旋转。它是冬夜最初的愿望，也是最后的答案。',
      palette: {
        light: '#c3ddff', main: '#5a3cc9', dark: '#07092a', glow: '#7d7dff',
        leaf: '#a5d6ff', leafDark: '#2a3f91', stem: '#3b3157', accent: '#e6f5ff',
        metalLight: '#f6fcff', metalMain: '#b9d7ff', metalDark: '#5f78bf',
        ribbon: '#2c3fa5', ribbonDark: '#101647', wingA: '#a9e9ff', wingB: '#4b3bc7'
      }
    }),
    make({
      id: 'carol', no: 49, name: '圣诞颂歌', rarity: 'UR', title: '平安夜的回响', motif: 'yuletide', snowcap: true,
      wingStyle: 'feather', crown: 'yuletidecrown',
      desc: '当第一声颂歌在雪夜里响起，墨绿色的果皮上开出红色浆果与金色星光。它把平安夜最温柔的那句祝福，藏进了果核。',
      palette: {
        light: '#e8ffd0', main: '#2e9e69', dark: '#093c32', glow: '#ffd36f',
        leaf: '#f6e8b0', leafDark: '#8f6c2c', stem: '#5c3a22', accent: '#fff7dc',
        metalLight: '#fffbe9', metalMain: '#f5d17e', metalDark: '#a2702f',
        ribbon: '#b51f31', ribbonDark: '#5c0f1c', wingA: '#ffe8a4', wingB: '#1f8e63'
      }
    }),
    make({
      id: 'dawn', no: 50, name: '晨曦圣果', rarity: 'UR', title: '破晓之约', motif: 'dawn',
      wingStyle: 'feather', crown: 'suncrown',
      desc: '长夜尽头，第一缕晨光落进果实里。橙金色的果肉燃烧着不会熄灭的日出，传说它是平安夜与黎明许下的约定。',
      palette: {
        light: '#fff3c4', main: '#f0763e', dark: '#6b1b2a', glow: '#ffb35e',
        leaf: '#ffe07a', leafDark: '#9b6a23', stem: '#6b3f20', accent: '#fff7e2',
        metalLight: '#fff8dd', metalMain: '#f3c263', metalDark: '#a45e2b',
        ribbon: '#b12536', ribbonDark: '#5a0f1a', wingA: '#ffe2a8', wingB: '#e0633c'
      }
    })
  ];

  const APPLE_MAP = Object.fromEntries(APPLES.map((a) => [a.id, a]));

  /* ============================================================
     SVG helpers
     ============================================================ */

  function twinkleStars(uid, items) {
    return items.map(([x, y, s, color, opacity, delay]) => (
      `<g class="a-twinkle" style="animation-delay:${delay}s" transform="translate(${x} ${y}) scale(${s})" opacity="${opacity}"><use href="#${uid}-star" fill="${color}"/></g>`
    )).join('');
  }

  function flakes(uid, items) {
    return items.map(([x, y, s, color, opacity, delay]) => (
      `<g class="a-twinkle" style="animation-delay:${delay}s" transform="translate(${x} ${y}) scale(${s})" opacity="${opacity}" stroke="${color}" fill="none" stroke-linecap="round"><use href="#${uid}-flake"/></g>`
    )).join('');
  }

  function rayLines(uid, count, r1, r2, color, width, cls, opacity, duration, offset) {
    let lines = '';
    for (let i = 0; i < count; i++) {
      const angle = (offset || 0) + (i * 360) / count;
      lines += `<line x1="200" y1="${200 - r1}" x2="200" y2="${200 - r2}" transform="rotate(${angle} 200 200)"/>`;
    }
    return `<g class="${cls}" style="animation-duration:${duration}s" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}">${lines}</g>`;
  }

  /* ───────────── small ornament helpers ───────────── */

  function flowerMark(x, y, scale, petal, center, opacity) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" opacity="${opacity == null ? .8 : opacity}">
      <g fill="${petal}">
        <circle cx="0" cy="-4.6" r="2.7"/><circle cx="4.4" cy="-1.4" r="2.7"/>
        <circle cx="2.7" cy="3.8" r="2.7"/><circle cx="-2.7" cy="3.8" r="2.7"/><circle cx="-4.4" cy="-1.4" r="2.7"/>
      </g>
      <circle r="2" fill="${center}"/>
    </g>`;
  }

  function berryMark(x, y, r, fill, opacity) {
    return `<g transform="translate(${x} ${y})" opacity="${opacity == null ? .95 : opacity}">
      <circle r="${r}" fill="${fill}"/>
      <circle cx="${(-r * .32).toFixed(1)}" cy="${(-r * .34).toFixed(1)}" r="${(r * .28).toFixed(1)}" fill="#fff" opacity=".5"/>
    </g>`;
  }

  function hollyLeafMark(x, y, rotation, scale, fill, edge, opacity) {
    return `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})" opacity="${opacity == null ? 1 : opacity}">
      <path d="M0 0 C8 -14 25 -20 43 -11 C29 -7 17 2 12 16 C6 7 -2 4 0 0 Z" fill="${fill}" stroke="${edge}" stroke-width=".8" stroke-opacity=".65"/>
      <path d="M4 1 C14 -4 26 -8 36 -10" fill="none" stroke="${edge}" stroke-width="1" opacity=".55"/>
    </g>`;
  }

  function hollySprig(x, y, rotation, scale, berryFill, opacity) {
    return `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})" opacity="${opacity == null ? 1 : opacity}">
      ${hollyLeafMark(0, 0, 0, 1, '#1c6b45', '#e2ffc8')}
      ${hollyLeafMark(0, 0, 148, .88, '#154f34', '#e2ffc8')}
      ${hollyLeafMark(2, 2, 64, .58, '#237a50', '#e2ffc8')}
      ${berryMark(24, -5, 4.8, berryFill)}
      ${berryMark(14, 12, 4.2, berryFill)}
      ${berryMark(37, 4, 4, berryFill)}
    </g>`;
  }

  function mapleMark(x, y, rotation, scale, fill, edge, opacity) {
    return `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})" opacity="${opacity == null ? 1 : opacity}">
      <path d="M0 -15 L4.6 -6 L13 -8.5 L9.6 -1 L16 3.6 L6 4.8 L4 12.6 L0 7.4 L-4 12.6 L-6 4.8 L-16 3.6 L-9.6 -1 L-13 -8.5 L-4.6 -6 Z" fill="${fill}" stroke="${edge}" stroke-width=".6" stroke-opacity=".5"/>
      <path d="M0 7 L0 19" fill="none" stroke="${edge}" stroke-width="1" stroke-linecap="round" opacity=".6"/>
    </g>`;
  }

  /* ───────────── defs ───────────── */

  function buildDefs(apple, uid) {
    const p = apple.palette;
    return `
      <radialGradient id="${uid}-body" cx="37%" cy="25%" r="82%">
        <stop offset="0" stop-color="${p.light}"/>
        <stop offset=".42" stop-color="${p.main}"/>
        <stop offset="1" stop-color="${p.dark}"/>
      </radialGradient>
      <radialGradient id="${uid}-bodyShade" cx="57%" cy="37%" r="68%">
        <stop offset=".44" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".35"/>
      </radialGradient>
      <linearGradient id="${uid}-leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${p.leaf}"/>
        <stop offset="1" stop-color="${p.leafDark}"/>
      </linearGradient>
      <linearGradient id="${uid}-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${p.metalLight}"/>
        <stop offset=".38" stop-color="${p.metalMain}"/>
        <stop offset=".72" stop-color="${p.metalMain}"/>
        <stop offset="1" stop-color="${p.metalDark}"/>
      </linearGradient>
      <linearGradient id="${uid}-wing" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${p.wingA}"/>
        <stop offset=".52" stop-color="${p.wingB}"/>
        <stop offset="1" stop-color="${p.wingB}" stop-opacity=".25"/>
      </linearGradient>
      <radialGradient id="${uid}-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${p.glow}" stop-opacity=".72"/>
        <stop offset=".45" stop-color="${p.glow}" stop-opacity=".24"/>
        <stop offset="1" stop-color="${p.glow}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${uid}-core" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".88"/>
        <stop offset=".38" stop-color="${p.accent}" stop-opacity=".5"/>
        <stop offset="1" stop-color="${p.accent}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${uid}-cosmos" cx="46%" cy="36%" r="76%">
        <stop offset="0" stop-color="#d9e8ff"/>
        <stop offset=".18" stop-color="#7a6bff"/>
        <stop offset=".48" stop-color="#3c2a9b"/>
        <stop offset=".8" stop-color="#111550"/>
        <stop offset="1" stop-color="#05061f"/>
      </radialGradient>
      <linearGradient id="${uid}-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".78"/>
        <stop offset=".46" stop-color="${p.accent}" stop-opacity=".08"/>
        <stop offset="1" stop-color="${p.accent}" stop-opacity=".48"/>
      </linearGradient>
      <linearGradient id="${uid}-snow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/>
        <stop offset="1" stop-color="#c8dcf7"/>
      </linearGradient>
      <filter id="${uid}-blur" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="8"/>
      </filter>
      <filter id="${uid}-blur4" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="4"/>
      </filter>
      <filter id="${uid}-blur2" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2"/>
      </filter>
      <clipPath id="${uid}-clip"><path d="${BODY}"/></clipPath>
      <path id="${uid}-star" d="${STAR}"/>
      <g id="${uid}-flake" fill="none" stroke-linecap="round">
        <path d="M0 -15 V15 M-13 -7.5 L13 7.5 M-13 7.5 L13 -7.5" stroke-width="1.9"/>
        <path d="M0 -15 l-4.2 -4.2 M0 -15 l4.2 -4.2 M0 15 l-4.2 4.2 M0 15 l4.2 4.2 M-13 -7.5 l-5.6 -1.3 M-13 -7.5 l-2.1 -5.4 M13 7.5 l5.6 1.3 M13 7.5 l2.1 5.4 M-13 7.5 l-5.6 1.3 M-13 7.5 l-2.1 5.4 M13 -7.5 l5.6 -1.3 M13 -7.5 l2.1 -5.4" stroke-width="1.45"/>
        <circle r="2.3" fill="currentColor" stroke="none"/>
      </g>`;
  }

  /* ───────────── wings ───────────── */

  function wingsSVG(apple, uid) {
    if (apple.wingStyle === 'none') return '';
    const p = apple.palette;
    const fill = `url(#${uid}-wing)`;
    const isShard = apple.wingStyle === 'shard';
    const edge = isShard ? p.accent : p.metalLight;

    let inner = '';
    if (isShard) {
      inner = `
        <g fill="${fill}" stroke="${edge}" stroke-width="1.2" stroke-opacity=".8" stroke-linejoin="round">
          <path d="M128 193 L18 108 L72 164 L13 151 L100 206 Z"/>
          <path d="M122 211 L14 187 L78 205 L35 233 L110 233 Z"/>
          <path d="M132 233 L60 264 L101 255 L109 283 L144 249 Z"/>
        </g>
        <g fill="none" stroke="${p.accent}" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round">
          <path d="M119 191 L36 120 M112 214 L36 193 M124 238 L72 258"/>
        </g>`;
    } else {
      inner = `
        <g fill="${fill}" stroke="${edge}" stroke-width="1.25" stroke-opacity=".62" stroke-linejoin="round">
          <path d="M126 197 C95 154 56 122 20 110 C53 137 84 168 108 205 Z"/>
          <path d="M126 211 C89 181 49 168 13 173 C50 189 84 212 110 236 Z"/>
          <path d="M130 226 C97 214 61 220 30 235 C63 238 95 252 120 270 Z"/>
          <path d="M134 240 C107 242 80 255 60 276 C90 267 119 276 142 290 Z"/>
        </g>
        <g fill="none" stroke="${p.accent}" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round">
          <path d="M122 199 C92 165 58 135 27 117"/>
          <path d="M121 212 C88 191 54 178 21 180"/>
          <path d="M126 228 C96 222 66 227 38 238"/>
          <path d="M134 245 C111 250 91 258 73 271"/>
        </g>`;
    }

    const scale = apple.rarity === 'UR' ? 1.06 : 1;
    return `
      <g class="a-wings" opacity="${apple.rarity === 'UR' ? .92 : .75}" transform="translate(200 205) scale(${scale}) translate(-200 -205)">
        <g>${inner}</g>
        <g transform="translate(400 0) scale(-1 1)">${inner}</g>
      </g>`;
  }

  /* ───────────── crowns ───────────── */

  function crownSVG(apple, uid) {
    const style = apple.crown;
    if (!style || style === 'none') return '';
    const p = apple.palette;
    const metal = `url(#${uid}-metal)`;
    const light = p.accent;
    const gem = p.glow;

    if (style === 'tiara') {
      return `<g class="a-crown">
        <path d="M147 110 L158 68 L176 89 L191 52 L209 89 L224 68 L253 110 Z" fill="${metal}" stroke="${light}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M151 101 H249" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
        <rect x="145" y="98" width="110" height="13" rx="6.5" fill="${metal}" stroke="${light}" stroke-width="1.2"/>
        <circle cx="158" cy="68" r="4" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="191" cy="52" r="3.6" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="209" cy="52" r="3.6" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="242" cy="68" r="4" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <path d="M200 97 L208 105 L200 113 L192 105 Z" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <path d="M147 114 H253" fill="none" stroke="${metal}" stroke-width="1.7" stroke-linecap="round" opacity=".7"/>
      </g>`;
    }

    if (style === 'icecrown') {
      return `<g class="a-crown">
        <path d="M140 112 L150 64 L170 92 L184 44 L198 88 L210 28 L222 88 L236 44 L250 92 L262 64 L260 112 Z" fill="${metal}" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M151 67 L160 104 M184 47 L190 104 M210 32 L210 104 M236 47 L230 104 M260 67 L248 104" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
        <rect x="140" y="102" width="120" height="14" rx="3.5" fill="${metal}" stroke="#fff" stroke-width="1.2"/>
        <circle cx="210" cy="28" r="5" fill="#fff" opacity=".95"/>
        <path d="M144 109 H256" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.1"/>
        <path d="M136 96 L152 84 L145 112 Z M264 96 L248 84 L255 112 Z" fill="${metal}" stroke="#fff" stroke-width="1" opacity=".85"/>
      </g>`;
    }

    if (style === 'starcrown') {
      return `<g class="a-crown">
        <path d="M132 100 L130 56 L158 79 L167 35 L184 68 L200 42 L216 68 L233 35 L242 79 L270 56 L268 100 Z" fill="${metal}" stroke="${light}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M138 88 C165 96 235 96 262 88" fill="none" stroke="#fff8df" stroke-width="1.6" opacity=".55"/>
        <rect x="131" y="93" width="138" height="15" rx="7.5" fill="${metal}" stroke="${light}" stroke-width="1.4"/>
        <path d="M137 100.5 H263" fill="none" stroke="#fff6d8" stroke-width="1" opacity=".65"/>
        <circle cx="130" cy="56" r="5" fill="${gem}" stroke="${light}" stroke-width="1.2"/>
        <circle cx="270" cy="56" r="5" fill="${gem}" stroke="${light}" stroke-width="1.2"/>
        <circle cx="167" cy="35" r="4" fill="${gem}" stroke="${light}" stroke-width="1"/>
        <circle cx="233" cy="35" r="4" fill="${gem}" stroke="${light}" stroke-width="1"/>
        <circle cx="200" cy="102" r="5" fill="${gem}" stroke="${light}" stroke-width="1.2"/>
        <use href="#${uid}-star" transform="translate(200 23) scale(1.05)" fill="${light}"/>
        <use href="#${uid}-star" transform="translate(200 23) scale(.5)" fill="#fff"/>
        <path d="M95 86 L106 76 L118 86 L106 96 Z" fill="${metal}" stroke="${light}" stroke-width="1" opacity=".85"/>
        <path d="M305 86 L294 76 L282 86 L294 96 Z" fill="${metal}" stroke="${light}" stroke-width="1" opacity=".85"/>
      </g>`;
    }

    if (style === 'mooncrown') {
      return `<g class="a-crown">
        <path d="M134 102 L136 62 L158 82 L166 44 L200 78 L234 44 L242 82 L264 62 L266 102 Z" fill="${metal}" stroke="${light}" stroke-width="1.4" stroke-linejoin="round"/>
        <rect x="132" y="95" width="136" height="15" rx="7.5" fill="${metal}" stroke="${light}" stroke-width="1.4"/>
        <path d="M138 102 H262" fill="none" stroke="#fff" opacity=".6" stroke-width="1"/>
        <path d="M200 4 C180 12 170 30 176 44 C182 56 199 58 214 50 C196 52 182 40 182 27 C182 17 190 9 200 4 Z" fill="${metal}" stroke="${light}" stroke-width="1.2"/>
        <use href="#${uid}-star" transform="translate(220 20) scale(.55)" fill="${light}"/>
        <circle cx="136" cy="62" r="4.5" fill="${gem}" stroke="${light}"/>
        <circle cx="264" cy="62" r="4.5" fill="${gem}" stroke="${light}"/>
        <circle cx="166" cy="44" r="3.4" fill="${gem}"/>
        <circle cx="234" cy="44" r="3.4" fill="${gem}"/>
        <circle cx="200" cy="102" r="5" fill="${gem}" stroke="${light}"/>
        <path d="M108 82 L117 72 L126 82 L117 92 Z" fill="${metal}" stroke="${light}" opacity=".8"/>
        <path d="M292 82 L283 72 L274 82 L283 92 Z" fill="${metal}" stroke="${light}" opacity=".8"/>
      </g>`;
    }

    if (style === 'hollycrown') {
      return `<g class="a-crown">
        ${hollyLeafMark(142, 104, 203, .66, '#1b6b46', '#e2ffc8')}
        ${hollyLeafMark(258, 104, -23, .66, '#1b6b46', '#e2ffc8')}
        ${hollyLeafMark(142, 104, 150, .5, '#134b34', '#e2ffc8')}
        ${hollyLeafMark(258, 104, 30, .5, '#134b34', '#e2ffc8')}
        <path d="M147 110 L158 68 L176 89 L191 52 L209 89 L224 68 L253 110 Z" fill="${metal}" stroke="${light}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M151 101 H249" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
        <rect x="145" y="98" width="110" height="14" rx="7" fill="${metal}" stroke="${light}" stroke-width="1.2"/>
        <use href="#${uid}-star" transform="translate(200 47) scale(.42)" fill="${light}"/>
        <circle cx="158" cy="68" r="4" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="242" cy="68" r="4" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="200" cy="105" r="4.8" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        ${berryMark(137, 96, 5, p.ribbon)}
        ${berryMark(263, 96, 5, p.ribbon)}
        ${berryMark(146, 86, 3.4, p.ribbon)}
        ${berryMark(254, 86, 3.4, p.ribbon)}
      </g>`;
    }

    if (style === 'galaxycrown') {
      return `<g class="a-crown">
        <path d="M144 112 L148 68 L166 91 L178 45 L192 88 L200 64 L208 88 L222 45 L234 91 L252 68 L256 112 Z" fill="${metal}" stroke="${light}" stroke-width="1.35" stroke-linejoin="round"/>
        <path d="M150 103 H250" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
        <rect x="143" y="100" width="114" height="14" rx="7" fill="${metal}" stroke="${light}" stroke-width="1.3"/>
        <use href="#${uid}-star" transform="translate(200 28) scale(.58)" fill="${light}"/>
        <use href="#${uid}-star" transform="translate(116 82) scale(.24)" fill="${light}" opacity=".75"/>
        <use href="#${uid}-star" transform="translate(284 82) scale(.24)" fill="${light}" opacity=".75"/>
        <circle cx="178" cy="46" r="4" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="222" cy="46" r="4" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="149" cy="68" r="3.4" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="251" cy="68" r="3.4" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <circle cx="200" cy="107" r="4.8" fill="${gem}" stroke="${light}" stroke-width=".8"/>
        <path d="M160 79 C178 84 222 84 240 79" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
        <circle cx="168" cy="86" r="1.5" fill="#fff" opacity=".7"/>
        <circle cx="232" cy="86" r="1.5" fill="#fff" opacity=".7"/>
      </g>`;
    }

    if (style === 'yuletidecrown') {
      return `<g class="a-crown">
        ${hollyLeafMark(140, 103, 204, .82, '#1b6b46', '#f0ffdc')}
        ${hollyLeafMark(260, 103, -24, .82, '#1b6b46', '#f0ffdc')}
        ${hollyLeafMark(138, 104, 150, .64, '#134b34', '#f0ffdc')}
        ${hollyLeafMark(262, 104, 30, .64, '#134b34', '#f0ffdc')}
        <path d="M132 100 L130 56 L158 79 L167 35 L184 68 L200 42 L216 68 L233 35 L242 79 L270 56 L268 100 Z" fill="${metal}" stroke="${light}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M138 88 C165 96 235 96 262 88" fill="none" stroke="#fff8df" stroke-width="1.6" opacity=".55"/>
        <rect x="131" y="93" width="138" height="15" rx="7.5" fill="${metal}" stroke="${light}" stroke-width="1.4"/>
        <path d="M137 100.5 H263" fill="none" stroke="#fff6d8" stroke-width="1" opacity=".65"/>
        <circle cx="130" cy="56" r="5" fill="${gem}" stroke="${light}" stroke-width="1.2"/>
        <circle cx="270" cy="56" r="5" fill="${gem}" stroke="${light}" stroke-width="1.2"/>
        <circle cx="167" cy="35" r="4" fill="${gem}" stroke="${light}" stroke-width="1"/>
        <circle cx="233" cy="35" r="4" fill="${gem}" stroke="${light}" stroke-width="1"/>
        <circle cx="200" cy="102" r="5" fill="${gem}" stroke="${light}" stroke-width="1.2"/>
        <use href="#${uid}-star" transform="translate(200 23) scale(1.05)" fill="${light}"/>
        <use href="#${uid}-star" transform="translate(200 23) scale(.5)" fill="#fff"/>
        ${berryMark(127, 94, 5.2, p.ribbon)}
        ${berryMark(273, 94, 5.2, p.ribbon)}
        ${berryMark(140, 104, 3.6, p.ribbon)}
        ${berryMark(260, 104, 3.6, p.ribbon)}
        <path d="M95 86 L106 76 L118 86 L106 96 Z" fill="${metal}" stroke="${light}" stroke-width="1" opacity=".85"/>
        <path d="M305 86 L294 76 L282 86 L294 96 Z" fill="${metal}" stroke="${light}" stroke-width="1" opacity=".85"/>
      </g>`;
    }

    if (style === 'suncrown') {
      const rays = Array.from({ length: 8 }, (_, i) => (
        `<path d="M200 27 L206 62 L194 62 Z" transform="rotate(${i * 45} 200 78)"/>`
      )).join('');
      return `<g class="a-crown">
        <g fill="${metal}" stroke="${light}" stroke-width=".8" opacity=".9">${rays}</g>
        <path d="M137 106 L145 70 L166 93 L180 55 L200 88 L220 55 L234 93 L255 70 L263 106 Z" fill="${metal}" stroke="${light}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M142 98 H258" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>
        <rect x="135" y="99" width="130" height="15" rx="7.5" fill="${metal}" stroke="${light}" stroke-width="1.4"/>
        <circle cx="200" cy="77" r="19" fill="${metal}" stroke="${light}" stroke-width="1.4"/>
        <circle cx="200" cy="77" r="11" fill="${gem}" stroke="#fff" stroke-width="1.1" opacity=".95"/>
        <g fill="none" stroke="#fff4cf" stroke-width="1.4" stroke-linecap="round" opacity=".8">
          <path d="M187 77 H213 M200 64 V90 M191 68 L209 86 M209 68 L191 86"/>
        </g>
        <circle cx="145" cy="70" r="4.2" fill="${gem}" stroke="${light}" stroke-width=".9"/>
        <circle cx="255" cy="70" r="4.2" fill="${gem}" stroke="${light}" stroke-width=".9"/>
        <circle cx="200" cy="107" r="4.8" fill="${gem}" stroke="${light}" stroke-width=".9"/>
        <use href="#${uid}-star" transform="translate(200 31) scale(.42)" fill="${light}"/>
        <use href="#${uid}-star" transform="translate(116 82) scale(.26)" fill="${light}" opacity=".8"/>
        <use href="#${uid}-star" transform="translate(284 82) scale(.26)" fill="${light}" opacity=".8"/>
      </g>`;
    }

    return '';
  }

  /* ───────────── backdrop crescents ───────────── */

  function crescentBack(apple, uid) {
    const p = apple.palette;
    if (apple.motif === 'moon') {
      return `<g class="a-twinkle" style="animation-delay:.4s">
        <path d="M312 70 C336 89 347 122 334 151 C321 179 290 190 263 178 C291 171 308 148 308 120 C308 102 310 86 312 70 Z" fill="url(#${uid}-metal)" opacity=".85"/>
        <use href="#${uid}-star" transform="translate(350 106) scale(.58)" fill="${p.accent}"/>
        <use href="#${uid}-star" transform="translate(292 58) scale(.32)" fill="${p.accent}"/>
      </g>`;
    }
    if (apple.motif === 'night') {
      return `<g class="a-twinkle" style="animation-delay:.7s">
        <path d="M73 91 C52 107 43 136 56 161 C68 184 95 194 119 184 C94 178 79 158 79 133 C79 118 78 104 73 91 Z" fill="url(#${uid}-metal)" opacity=".75"/>
        <use href="#${uid}-star" transform="translate(37 122) scale(.5)" fill="${p.accent}"/>
        <use href="#${uid}-star" transform="translate(112 53) scale(.34)" fill="${p.accent}"/>
      </g>`;
    }
    return '';
  }

  /* ───────────── orbit stars (UR) ───────────── */

  function orbitStars(apple, uid) {
    const p = apple.palette;
    const stars = [
      [67, 82, .5, p.accent, .9, 0],
      [334, 86, .42, p.glow, .85, .7],
      [38, 259, .38, p.accent, .8, 1.3],
      [360, 292, .43, p.glow, .85, .4],
      [86, 339, .36, p.accent, .75, 1.0]
    ].map(([x, y, s, color, op, delay]) => (
      `<g class="a-twinkle" style="animation-delay:${delay}s" transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><use href="#${uid}-star" fill="${color}"/></g>`
    )).join('');
    return `<g class="a-orbit" style="animation-duration:44s">${stars}</g>`;
  }

  /* ───────────── back layer ───────────── */

  function backDecor(apple, uid) {
    const p = apple.palette;
    const r = apple.rarity;
    let s = '';

    s += `<ellipse cx="200" cy="349" rx="88" ry="13" fill="#000" opacity="${r === 'R' ? .34 : .44}" filter="url(#${uid}-blur)"/>`;

    const glowSize = { R: 128, SR: 158, SSR: 181, UR: 198 }[r];
    const glowOpacity = { R: .22, SR: .42, SSR: .52, UR: .64 }[r];
    s += `<ellipse cx="200" cy="205" rx="${glowSize}" ry="${glowSize}" fill="url(#${uid}-glow)" opacity="${glowOpacity}"/>`;

    if (r === 'SR') {
      s += `<circle cx="200" cy="200" r="143" fill="none" stroke="url(#${uid}-metal)" stroke-width="1.5" opacity=".55"/>
        <circle class="a-spin" cx="200" cy="200" r="150" fill="none" stroke="${p.accent}" stroke-width="2.2" stroke-dasharray="1 11" stroke-linecap="round" opacity=".55"/>`;
    } else if (r === 'SSR') {
      s += rayLines(uid, 16, 120, 178, p.glow, 1.3, 'a-spin-rev', .32, 54, 0);
      s += `<circle cx="200" cy="200" r="151" fill="none" stroke="url(#${uid}-metal)" stroke-width="2" opacity=".72"/>
        <circle class="a-spin" cx="200" cy="200" r="159" fill="none" stroke="${p.accent}" stroke-width="2.1" stroke-dasharray="18 10" stroke-linecap="round" opacity=".55"/>
        <circle class="a-spin-rev" cx="200" cy="200" r="143" fill="none" stroke="url(#${uid}-metal)" stroke-width="1.4" stroke-dasharray="1 7" opacity=".65"/>`;
    } else if (r === 'UR') {
      s += rayLines(uid, 24, 72, 196, p.glow, 1.2, 'a-spin-slow', .38, 82, 0);
      s += rayLines(uid, 12, 150, 194, p.accent, 2.2, 'a-spin-rev', .34, 58, 15);
      s += `<circle cx="200" cy="200" r="164" fill="none" stroke="url(#${uid}-metal)" stroke-width="2.2" opacity=".82"/>
        <circle class="a-spin" cx="200" cy="200" r="172" fill="none" stroke="${p.accent}" stroke-width="2.6" stroke-dasharray="16 9" stroke-linecap="round" opacity=".6"/>
        <circle class="a-spin-rev" cx="200" cy="200" r="154" fill="none" stroke="url(#${uid}-metal)" stroke-width="1.6" stroke-dasharray="2 8" opacity=".7"/>
        <circle class="a-spin-slow" cx="200" cy="200" r="183" fill="none" stroke="url(#${uid}-metal)" stroke-width="1.2" stroke-dasharray="1 6" opacity=".55"/>`;
    }

    s += crescentBack(apple, uid);
    if (r === 'UR') s += orbitStars(apple, uid);
    if (apple.wingStyle !== 'none') s += wingsSVG(apple, uid);

    return s;
  }

  /* ───────────── filigree (SSR / UR) ───────────── */

  function filigreeLayer(apple, uid) {
    const r = apple.rarity;
    if (r !== 'SSR' && r !== 'UR') return '';
    const metal = `url(#${uid}-metal)`;

    if (r === 'SSR') {
      return `<g clip-path="url(#${uid}-clip)" fill="none" stroke="${metal}" stroke-width="1.8" stroke-linecap="round" opacity=".66">
        <path d="M200 171 C166 199 148 237 153 279"/>
        <path d="M200 171 C234 199 252 237 247 279"/>
        <path d="M200 175 C187 203 180 232 183 264 C188 252 194 251 200 258 C206 251 212 252 217 264 C220 232 213 203 200 175 Z"/>
        <path d="M113 246 C133 293 166 318 200 321 C234 318 267 293 287 246" opacity=".75"/>
        <path d="M126 226 C136 214 147 212 157 219" opacity=".58"/>
        <path d="M274 226 C264 214 253 212 243 219" opacity=".58"/>
        <circle cx="200" cy="256" r="4.5" fill="${metal}" stroke="none"/>
        <circle cx="200" cy="211" r="2.5" fill="${metal}" stroke="none"/>
        <circle cx="161" cy="292" r="2.2" fill="${metal}" stroke="none"/>
        <circle cx="239" cy="292" r="2.2" fill="${metal}" stroke="none"/>
      </g>`;
    }

    return `<g clip-path="url(#${uid}-clip)" fill="none" stroke="${metal}" stroke-width="2" stroke-linecap="round" opacity=".78">
      <path d="M200 164 C160 190 131 230 130 274 C142 251 161 243 181 247"/>
      <path d="M200 164 C240 190 269 230 270 274 C258 251 239 243 219 247"/>
      <path d="M200 166 C184 197 174 229 178 263 C188 247 196 247 200 256 C204 247 212 247 222 263 C226 229 216 197 200 166 Z"/>
      <path d="M110 247 C132 310 169 332 200 335 C231 332 268 310 290 247" opacity=".85"/>
      <path d="M123 264 C146 294 172 310 200 314 C228 310 254 294 277 264" opacity=".55"/>
      <path d="M145 218 C154 204 168 197 182 199" opacity=".6"/>
      <path d="M255 218 C246 204 232 197 218 199" opacity=".6"/>
      <path d="M118 278 C131 268 146 268 158 279" opacity=".45"/>
      <path d="M282 278 C269 268 254 268 242 279" opacity=".45"/>
      <circle cx="200" cy="300" r="5.5" fill="${metal}" stroke="none"/>
      <circle cx="200" cy="204" r="3" fill="${metal}" stroke="none"/>
      <circle cx="166" cy="305" r="2.4" fill="${metal}" stroke="none"/>
      <circle cx="234" cy="305" r="2.4" fill="${metal}" stroke="none"/>
      <circle cx="142" cy="235" r="2" fill="${metal}" stroke="none"/>
      <circle cx="258" cy="235" r="2" fill="${metal}" stroke="none"/>
      <use href="#${uid}-star" transform="translate(200 277) scale(.9)" fill="${metal}" stroke="none"/>
    </g>`;
  }

  /* ───────────── skin overlays inside the apple ───────────── */

  function skinOverlay(apple, uid) {
    const r = apple.rarity;
    const m = apple.motif;
    const p = apple.palette;
    let s = '';

    if (r === 'R') {
      if (m === 'honey') s += `<ellipse cx="200" cy="228" rx="62" ry="58" fill="url(#${uid}-core)" opacity=".32"/>`;
      if (m === 'fuji') s += `<g fill="#fff" opacity=".55"><circle cx="160" cy="143" r="2.2"/><circle cx="169" cy="138" r="1.4"/><circle cx="151" cy="149" r="1.1"/></g>`;
      if (m === 'ruby') s += `<path d="M150 185 C165 160 185 151 204 151" fill="none" stroke="#ffb7c7" stroke-width="7" opacity=".2" stroke-linecap="round" filter="url(#${uid}-blur4)"/>`;
      if (m === 'green') s += `<ellipse cx="192" cy="222" rx="58" ry="56" fill="url(#${uid}-core)" opacity=".18"/>`;
      return s;
    }

    if (m === 'candy' || m === 'caramel') {
      s += `<ellipse cx="200" cy="222" rx="92" ry="96" fill="url(#${uid}-core)" opacity=".45"/>
        <path d="M94 183 C134 152 266 152 306 183 C272 172 244 189 220 181 C192 170 164 190 142 183 C121 176 108 178 94 183 Z" fill="#fff3d4" opacity=".3"/>`;
      const sprinkles = [
        [162, 192, 30, '#fff3dc'], [230, 178, -35, '#ffe6a8'], [266, 222, 20, '#ffffff'],
        [150, 236, -40, '#ffd2e1'], [206, 214, 55, '#fff3dc'], [238, 262, 10, '#aef2ff'],
        [176, 274, -20, '#ffffff'], [270, 267, -40, '#ffe6a8'], [128, 263, 60, '#ffffff'],
        [217, 294, 0, '#ffd2e1'], [242, 226, -10, '#fff3dc'], [186, 245, 70, '#ffe6a8']
      ];
      s += `<g stroke-linecap="round" stroke-width="4.2">${sprinkles.map(([x, y, rot, col]) => (
        `<line x1="${x - 6}" y1="${y}" x2="${x + 6}" y2="${y}" transform="rotate(${rot} ${x} ${y})" stroke="${col}"/>`
      )).join('')}</g>`;
      return s;
    }

    if (m === 'frostbell') {
      s += `<ellipse cx="200" cy="225" rx="90" ry="92" fill="url(#${uid}-core)" opacity=".25"/>
        <g fill="none" stroke="#fff" stroke-linecap="round" opacity=".55">
          <use href="#${uid}-flake" transform="translate(169 242) scale(2.15)"/>
          <use href="#${uid}-flake" transform="translate(246 198) scale(1.25)" opacity=".75"/>
        </g>
        <path d="M106 200 C120 270 160 322 200 332 C240 322 280 270 294 200" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>`;
      return s;
    }

    if (m === 'velvet') {
      s += `<ellipse cx="200" cy="225" rx="92" ry="92" fill="url(#${uid}-core)" opacity=".22"/>
        <g fill="#fff" stroke="#fff" stroke-linecap="round" opacity=".45">
          <use href="#${uid}-flake" transform="translate(248 236) scale(1.5)"/>
          <use href="#${uid}-flake" transform="translate(155 268) scale(.9)" opacity=".75"/>
        </g>
        <g fill="#fff" opacity=".55"><circle cx="155" cy="204" r="2.4"/><circle cx="266" cy="258" r="2"/><circle cx="182" cy="292" r="1.8"/><circle cx="238" cy="182" r="1.6"/></g>`;
      return s;
    }

    if (m === 'amber') {
      s += `<ellipse cx="200" cy="225" rx="93" ry="95" fill="url(#${uid}-core)" opacity=".66"/>
        <g fill="#fff6c9" filter="url(#${uid}-blur2)" opacity=".62">
          <circle cx="163" cy="224" r="14"/><circle cx="236" cy="196" r="10"/><circle cx="210" cy="271" r="12"/><circle cx="260" cy="247" r="9"/>
        </g>
        <g fill="#fffbe6">
          <circle cx="163" cy="224" r="3.2"/><circle cx="236" cy="196" r="2.5"/><circle cx="210" cy="271" r="2.8"/><circle cx="260" cy="247" r="2.2"/><circle cx="182" cy="292" r="1.8"/>
        </g>`;
      return s;
    }

    if (m === 'flower') {
      s += `<ellipse cx="200" cy="225" rx="91" ry="94" fill="url(#${uid}-core)" opacity=".28"/>
        <g clip-path="url(#${uid}-clip)">
          ${flowerMark(160, 208, 1.35, p.accent, p.glow, .84)}
          ${flowerMark(246, 236, 1.08, '#fff8e6', p.glow, .78)}
          ${flowerMark(182, 274, .9, p.accent, p.glow, .7)}
          ${flowerMark(236, 180, .76, '#fff8e6', p.glow, .64)}
          ${flowerMark(148, 266, .62, p.accent, p.glow, .56)}
          ${flowerMark(273, 280, .62, '#fff8e6', p.glow, .55)}
          <g fill="#fff" opacity=".65"><circle cx="151" cy="228" r="1.4"/><circle cx="225" cy="252" r="1.2"/><circle cx="265" cy="205" r="1.3"/><circle cx="210" cy="289" r="1.1"/></g>
        </g>`;
      return s;
    }

    if (m === 'berry') {
      s += `<ellipse cx="200" cy="224" rx="91" ry="94" fill="url(#${uid}-core)" opacity=".3"/>
        <g clip-path="url(#${uid}-clip)">
          <g fill="#2f6b3c" opacity=".82">
            <path d="M144 212 C130 200 133 187 145 181 C148 194 152 203 158 212 Z"/>
            <path d="M252 270 C266 262 278 266 283 278 C270 280 260 284 250 280 Z"/>
            <path d="M252 190 C264 178 278 180 284 191 C272 194 261 200 253 198 Z"/>
          </g>
          ${berryMark(155, 218, 5.3, p.ribbon)} ${berryMark(165, 227, 4.4, p.glow)} ${berryMark(153, 232, 4.2, p.glow)} ${berryMark(171, 214, 3.6, p.ribbon)}
          ${berryMark(244, 252, 5, p.glow)} ${berryMark(255, 259, 4.3, p.ribbon)} ${berryMark(241, 268, 4, p.ribbon)} ${berryMark(266, 246, 3.4, p.glow)}
          ${berryMark(262, 188, 4, p.ribbon)} ${berryMark(271, 196, 3.4, p.glow)}
          ${berryMark(192, 286, 3.4, p.ribbon)}
          <g fill="#fff" opacity=".6"><circle cx="143" cy="246" r="1.5"/><circle cx="228" cy="204" r="1.2"/><circle cx="278" cy="218" r="1.3"/><circle cx="180" cy="270" r="1.2"/></g>
        </g>`;
      return s;
    }

    if (m === 'mint') {
      s += `<ellipse cx="200" cy="225" rx="91" ry="94" fill="url(#${uid}-core)" opacity=".3"/>
        <g clip-path="url(#${uid}-clip)" fill="none" stroke-linecap="round">
          <path d="M94 236 C142 176 196 254 238 198 C268 160 302 190 320 222" stroke="${p.wingA}" stroke-width="18" opacity=".36" filter="url(#${uid}-blur4)"/>
          <path d="M90 206 C140 238 190 162 238 212 C268 242 300 232 320 204" stroke="${p.wingB}" stroke-width="7" opacity=".38" filter="url(#${uid}-blur4)"/>
          <path d="M104 284 C146 260 198 296 252 266 C280 250 300 256 314 270" stroke="${p.accent}" stroke-width="4" opacity=".42" filter="url(#${uid}-blur2)"/>
        </g>
        <g fill="none" stroke="#fff" stroke-linecap="round" opacity=".42">
          <use href="#${uid}-flake" transform="translate(252 218) scale(1.15)"/>
          <use href="#${uid}-flake" transform="translate(166 266) scale(.74)"/>
        </g>
        <g fill="${p.accent}" opacity=".7"><circle cx="158" cy="208" r="1.6"/><circle cx="268" cy="190" r="1.4"/><circle cx="226" cy="282" r="1.3"/></g>`;
      return s;
    }

    if (m === 'mulled') {
      s += `<ellipse cx="200" cy="226" rx="92" ry="95" fill="url(#${uid}-core)" opacity=".46"/>
        <g clip-path="url(#${uid}-clip)">
          <g transform="translate(160 232)">
            <circle r="17" fill="#ffb35e" opacity=".5"/>
            <circle r="17" fill="none" stroke="#ffe2ad" stroke-width="2" opacity=".7"/>
            <path d="M-17 0 H17 M0 -17 V17 M-12 -12 L12 12 M-12 12 L12 -12" fill="none" stroke="#ffe9c4" stroke-width="1.1" opacity=".65"/>
          </g>
          <g transform="translate(246 256) rotate(18)">
            <circle r="13" fill="#ffb35e" opacity=".38"/>
            <circle r="13" fill="none" stroke="#ffe2ad" stroke-width="1.6" opacity=".6"/>
            <path d="M-13 0 H13 M0 -13 V13 M-9 -9 L9 9 M-9 9 L9 -9" fill="none" stroke="#ffe9c4" stroke-width=".9" opacity=".55"/>
          </g>
          <g class="a-twinkle" style="animation-delay:.5s" fill="#ffd58a"><use href="#${uid}-star" transform="translate(210 208) scale(.72)"/><use href="#${uid}-star" transform="translate(274 214) scale(.48)"/></g>
          <g fill="#fff0cf" opacity=".75"><circle cx="188" cy="282" r="1.8"/><circle cx="284" cy="264" r="1.4"/><circle cx="142" cy="272" r="1.3"/><circle cx="226" cy="300" r="1.2"/></g>
        </g>`;
      return s;
    }

    if (m === 'maple') {
      s += `<ellipse cx="200" cy="225" rx="91" ry="94" fill="url(#${uid}-core)" opacity=".3"/>
        <g clip-path="url(#${uid}-clip)">
          ${mapleMark(158, 222, -25, 1.05, '#ffd27a', '#fff0c8', .82)}
          ${mapleMark(248, 242, 25, .9, p.accent, '#fff0c8', .76)}
          ${mapleMark(190, 282, 10, .8, p.glow, '#fff0c8', .7)}
          ${mapleMark(258, 190, -10, .55, '#ffe1a8', '#fff0c8', .62)}
          <g fill="#ffe1ad" opacity=".75"><circle cx="144" cy="270" r="1.5"/><circle cx="216" cy="204" r="1.3"/><circle cx="270" cy="280" r="1.4"/></g>
        </g>`;
      return s;
    }

    if (m === 'aurora') {
      s += `<ellipse cx="200" cy="223" rx="94" ry="96" fill="url(#${uid}-core)" opacity=".22"/>
        <g clip-path="url(#${uid}-clip)" fill="none" stroke-linecap="round">
          <path d="M90 240 C140 174 194 258 238 204 C270 166 306 196 322 226" stroke="${p.wingA}" stroke-width="20" opacity=".38" filter="url(#${uid}-blur4)"/>
          <path d="M88 202 C142 232 190 158 238 206 C268 236 300 228 320 196" stroke="${p.wingB}" stroke-width="8" opacity=".4" filter="url(#${uid}-blur4)"/>
          <path d="M100 286 C144 258 200 300 256 264 C284 246 302 252 316 270" stroke="${p.accent}" stroke-width="5" opacity=".45" filter="url(#${uid}-blur2)"/>
        </g>
        <g fill="${p.accent}" opacity=".8"><circle cx="158" cy="206" r="2"/><circle cx="244" cy="256" r="1.6"/><circle cx="268" cy="190" r="1.5"/><circle cx="186" cy="288" r="1.4"/></g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'ice') {
      s += `<g clip-path="url(#${uid}-clip)">
          <path d="M200 151 L244 206 L208 240 L158 194 Z" fill="#fff" opacity=".17"/>
          <path d="M94 202 L158 194 L143 267 L99 262 Z" fill="#fff" opacity=".1"/>
          <path d="M242 206 L306 196 L302 258 L258 268 Z" fill="#fff" opacity=".12"/>
          <path d="M143 267 L208 240 L258 268 L200 342 Z" fill="#cfefff" opacity=".1"/>
          <path d="M200 151 L244 206 L258 268 L200 342" fill="none" stroke="#fff" stroke-width="1.5" opacity=".28"/>
          <path d="M244 206 L208 240 L258 268" fill="none" stroke="#fff" stroke-width="1.2" opacity=".24"/>
          <path d="M94 202 L200 151" fill="none" stroke="#fff" stroke-width="2" opacity=".25"/>
        </g>
        <g fill="none" stroke="#fff" stroke-linecap="round" opacity=".36">
          <use href="#${uid}-flake" transform="translate(172 280) scale(1.6)"/>
          <use href="#${uid}-flake" transform="translate(252 186) scale(1.05)"/>
        </g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'bell') {
      s += `<ellipse cx="200" cy="223" rx="92" ry="95" fill="url(#${uid}-core)" opacity=".34"/>
        <path d="M104 188 C132 154 268 154 296 188" fill="none" stroke="#fff7d6" stroke-width="4" opacity=".26"/>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'moon') {
      s += `<ellipse cx="200" cy="224" rx="92" ry="95" fill="url(#${uid}-core)" opacity=".28"/>
        <g fill="#ffd9f0" opacity=".65"><circle cx="162" cy="202" r="1.8"/><circle cx="240" cy="248" r="2.2"/><circle cx="270" cy="206" r="1.4"/><circle cx="180" cy="286" r="1.6"/></g>
        <path d="M110 280 C143 322 174 332 200 333 C226 332 257 322 290 280" fill="none" stroke="#ffd6ee" stroke-width="2" opacity=".32"/>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'holly') {
      s += `<ellipse cx="200" cy="224" rx="91" ry="94" fill="url(#${uid}-core)" opacity=".3"/>
        <g clip-path="url(#${uid}-clip)">
          ${hollyLeafMark(154, 230, 202, .92, '#1b6b46', '#e2ffc8', .88)}
          ${hollyLeafMark(246, 238, -20, .88, '#1b6b46', '#e2ffc8', .88)}
          ${hollyLeafMark(168, 284, 150, .66, '#134b34', '#e2ffc8', .8)}
          ${hollyLeafMark(236, 286, 28, .68, '#134b34', '#e2ffc8', .8)}
          ${berryMark(158, 226, 6.2, p.ribbon)}
          ${berryMark(173, 235, 4.8, p.ribbon)}
          ${berryMark(153, 242, 4.4, p.ribbon)}
          ${berryMark(244, 234, 5.8, p.ribbon)}
          ${berryMark(258, 242, 4.4, p.ribbon)}
          ${berryMark(236, 244, 3.8, p.ribbon)}
          ${berryMark(186, 279, 3.8, p.ribbon)}
          ${berryMark(216, 282, 3.2, p.ribbon)}
          <g fill="#fff" opacity=".5"><circle cx="144" cy="214" r="1.4"/><circle cx="272" cy="220" r="1.2"/><circle cx="202" cy="269" r="1.2"/><circle cx="222" cy="253" r="1"/></g>
        </g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'gem') {
      s += `<g clip-path="url(#${uid}-clip)">
          <path d="M200 151 L244 206 L208 240 L158 194 Z" fill="${p.light}" opacity=".2"/>
          <path d="M94 202 L158 194 L143 267 L99 262 Z" fill="#fff" opacity=".1"/>
          <path d="M242 206 L306 196 L302 258 L258 268 Z" fill="${p.accent}" opacity=".13"/>
          <path d="M143 267 L208 240 L258 268 L200 342 Z" fill="${p.glow}" opacity=".13"/>
          <path d="M200 151 L244 206 L258 268 L200 342" fill="none" stroke="${p.accent}" stroke-width="1.5" opacity=".34"/>
          <path d="M244 206 L208 240 L258 268" fill="none" stroke="${p.accent}" stroke-width="1.2" opacity=".28"/>
          <path d="M94 202 L200 151" fill="none" stroke="${p.accent}" stroke-width="2" opacity=".3"/>
          <g transform="translate(200 255)" fill="${p.glow}" stroke="${p.accent}" stroke-width=".9" opacity=".6">
            <path d="M0 -25 L19 -7 L11 22 L-11 22 L-19 -7 Z"/>
            <path d="M0 -25 L0 22 M-19 -7 L19 -7 M-11 22 L19 -7 M11 22 L-19 -7" fill="none" stroke-width="1" opacity=".65"/>
          </g>
          <g fill="#fff" opacity=".8"><circle cx="158" cy="208" r="1.7"/><circle cx="270" cy="210" r="1.4"/><circle cx="252" cy="292" r="1.3"/><circle cx="134" cy="278" r="1.2"/></g>
        </g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'galaxy') {
      s += `<g clip-path="url(#${uid}-clip)">
          <rect x="86" y="140" width="228" height="212" fill="url(#${uid}-cosmos)" opacity=".9"/>
          <path d="M100 266 C146 212 196 284 242 216 C272 176 312 206 318 248" fill="none" stroke="${p.wingA}" stroke-width="16" opacity=".3" filter="url(#${uid}-blur4)"/>
          <path d="M102 196 C148 234 188 166 236 224 C266 258 300 240 318 208" fill="none" stroke="${p.glow}" stroke-width="6" opacity=".32" filter="url(#${uid}-blur4)"/>
          <g fill="#fff">
            <circle cx="150" cy="198" r="2"/><circle cx="176" cy="278" r="1.6"/><circle cx="246" cy="180" r="1.8"/><circle cx="268" cy="238" r="1.5"/><circle cx="144" cy="236" r="1.2"/><circle cx="218" cy="294" r="1.7"/><circle cx="286" cy="198" r="1.1"/>
          </g>
          <g class="a-twinkle" fill="${p.accent}"><use href="#${uid}-star" transform="translate(228 258) scale(.52)"/><use href="#${uid}-star" transform="translate(166 188) scale(.34)"/></g>
        </g>
        <g clip-path="url(#${uid}-clip)" opacity=".18">
          <path d="M200 151 C226 119 289 131 303 193 C317 257 270 330 200 341 Z" fill="#02031a"/>
        </g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'wishgold') {
      s += `<ellipse cx="200" cy="228" rx="94" ry="97" fill="url(#${uid}-core)" opacity=".6"/>
        <g clip-path="url(#${uid}-clip)" opacity=".28" stroke="#fffbea" stroke-width="2" stroke-linecap="round">
          ${Array.from({ length: 12 }, (_, i) => `<line x1="200" y1="230" x2="200" y2="120" transform="rotate(${i * 30} 200 230)"/>`).join('')}
        </g>
        <g fill="#fffbe8" opacity=".8"><circle cx="158" cy="196" r="2.2"/><circle cx="252" cy="228" r="1.8"/><circle cx="214" cy="288" r="2"/><circle cx="148" cy="272" r="1.4"/><circle cx="264" cy="280" r="1.5"/></g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'night') {
      s += `<g clip-path="url(#${uid}-clip)">
          <rect x="86" y="140" width="228" height="212" fill="url(#${uid}-cosmos)" opacity=".93"/>
          <path d="M100 268 C146 214 196 286 242 218 C272 178 312 208 318 250" fill="none" stroke="#9b8cff" stroke-width="18" opacity=".26" filter="url(#${uid}-blur4)"/>
          <path d="M102 196 C148 234 188 166 236 224 C266 258 300 240 318 208" fill="none" stroke="#7be7ff" stroke-width="7" opacity=".28" filter="url(#${uid}-blur4)"/>
          <g fill="#fff">
            <circle cx="150" cy="198" r="2.2"/><circle cx="176" cy="278" r="1.7"/><circle cx="246" cy="180" r="2"/><circle cx="268" cy="238" r="1.6"/><circle cx="144" cy="236" r="1.2"/><circle cx="218" cy="294" r="1.8"/><circle cx="286" cy="198" r="1.2"/>
          </g>
          <g class="a-twinkle" fill="#d9ecff"><use href="#${uid}-star" transform="translate(228 258) scale(.55)"/><use href="#${uid}-star" transform="translate(166 188) scale(.35)"/></g>
        </g>
        <g clip-path="url(#${uid}-clip)" opacity=".2">
          <path d="M200 151 C226 119 289 131 303 193 C317 257 270 330 200 341 Z" fill="#02031a"/>
        </g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'yuletide') {
      s += `<g clip-path="url(#${uid}-clip)">
          <ellipse cx="198" cy="228" rx="94" ry="96" fill="url(#${uid}-core)" opacity=".32"/>
          <g class="a-twinkle" style="animation-delay:.4s" fill="${p.accent}">
            <use href="#${uid}-star" transform="translate(206 204) scale(.78)"/>
            <use href="#${uid}-star" transform="translate(158 270) scale(.46)"/>
            <use href="#${uid}-star" transform="translate(256 264) scale(.5)"/>
          </g>
          ${hollyLeafMark(154, 226, 202, .95, '#1b6b46', '#f0ffdc', .88)}
          ${hollyLeafMark(246, 234, -20, .92, '#1b6b46', '#f0ffdc', .88)}
          ${hollyLeafMark(170, 286, 150, .68, '#134b34', '#f0ffdc', .82)}
          ${hollyLeafMark(236, 286, 28, .7, '#134b34', '#f0ffdc', .82)}
          ${berryMark(156, 224, 6.4, p.ribbon)}
          ${berryMark(172, 234, 5, p.ribbon)}
          ${berryMark(151, 242, 4.6, p.ribbon)}
          ${berryMark(244, 232, 6, p.ribbon)}
          ${berryMark(258, 240, 4.6, p.ribbon)}
          ${berryMark(236, 243, 4, p.ribbon)}
          <g fill="#fff6cf" opacity=".8"><circle cx="146" cy="266" r="1.7"/><circle cx="204" cy="298" r="1.5"/><circle cx="286" cy="202" r="1.4"/><circle cx="130" cy="208" r="1.3"/><circle cx="226" cy="178" r="1.3"/></g>
        </g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    if (m === 'dawn') {
      s += `<g clip-path="url(#${uid}-clip)">
          <ellipse cx="200" cy="231" rx="95" ry="97" fill="url(#${uid}-core)" opacity=".58"/>
          <g opacity=".32" stroke="${p.metalMain}" stroke-width="2.2" stroke-linecap="round">
            ${Array.from({ length: 12 }, (_, i) => `<line x1="200" y1="232" x2="200" y2="112" transform="rotate(${i * 30 + 15} 200 232)"/>`).join('')}
          </g>
          <path d="M96 262 C136 212 264 212 304 262" fill="none" stroke="${p.glow}" stroke-width="10" opacity=".25" filter="url(#${uid}-blur4)"/>
          <path d="M112 286 C150 240 250 240 288 286" fill="none" stroke="${p.accent}" stroke-width="3" opacity=".45"/>
          <g fill="#fff8df" opacity=".82"><circle cx="164" cy="204" r="2"/><circle cx="238" cy="222" r="1.7"/><circle cx="270" cy="258" r="1.5"/><circle cx="146" cy="264" r="1.4"/><circle cx="212" cy="292" r="1.7"/></g>
          <g class="a-twinkle" style="animation-delay:.2s" fill="${p.accent}"><use href="#${uid}-star" transform="translate(246 192) scale(.62)"/><use href="#${uid}-star" transform="translate(168 280) scale(.4)"/></g>
        </g>`;
      s += filigreeLayer(apple, uid);
      return s;
    }

    return s;
  }

  /* ───────────── snow cap / leaves / highlights ───────────── */

  function snowCapSVG(apple, uid) {
    if (!apple.snowcap) return '';
    return `<g class="a-snowcap">
      <path d="M112 178 C124 152 153 138 176 145 C188 148 194 157 202 148 C220 130 249 134 268 149 C279 158 287 169 291 181 C275 168 257 163 242 171 C226 158 211 155 198 168 C183 154 160 151 144 162 C133 169 122 175 112 178 Z" fill="url(#${uid}-snow)" stroke="#fff" stroke-width="1.2" stroke-opacity=".7"/>
      <path d="M128 170 C146 155 163 151 179 158 M216 155 C231 146 248 148 262 159 M143 168 C152 162 163 161 174 164" fill="none" stroke="#b9d5f5" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>
      <g fill="#fff" opacity=".9"><circle cx="147" cy="151" r="1.6"/><circle cx="224" cy="147" r="1.3"/><circle cx="260" cy="157" r="1.5"/><circle cx="185" cy="147" r="1.1"/></g>
    </g>`;
  }

  function foliage(apple, uid) {
    const p = apple.palette;
    const r = apple.rarity;

    if (apple.motif === 'candy') {
      return `<g>
        <rect x="196.5" y="50" width="9" height="112" rx="4.5" fill="#c3925b"/>
        <rect x="198.5" y="52" width="2.6" height="108" rx="1.3" fill="#f6d7aa" opacity=".8"/>
      </g>`;
    }

    const secondary = (r === 'SSR' || r === 'UR')
      ? `<g opacity="${r === 'UR' ? .86 : .68}">
          <path d="M194 124 C176 101 151 92 126 100 C139 121 160 137 188 136 C193 135 196 130 194 124 Z" fill="url(#${uid}-leaf)" stroke="${p.leafDark}" stroke-width="1" stroke-opacity=".55"/>
          <path d="M190 122 C172 112 152 106 134 104" fill="none" stroke="${r === 'UR' ? p.metalLight : '#f2ffd0'}" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>
        </g>`
      : '';

    return `${secondary}
      <path d="M200 156 C202 130 198 112 191 96" fill="none" stroke="${p.stem}" stroke-width="${r === 'UR' ? 10 : 8.5}" stroke-linecap="round"/>
      <path d="M199 152 C200 133 197 116 191 101" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".18"/>
      <g class="a-leaf">
        <path d="M198 127 C216 100 246 88 278 97 C267 122 242 142 210 139 C203 138 198 133 198 127 Z" fill="url(#${uid}-leaf)" stroke="${p.leafDark}" stroke-width="1.2" stroke-opacity=".6"/>
        <path d="M203 127 C224 118 245 108 270 101" fill="none" stroke="${r === 'UR' ? p.metalLight : '#f7ffd8'}" stroke-width="${r === 'UR' ? 2.2 : 1.8}" stroke-linecap="round" opacity=".75"/>
        <path d="M222 121 C228 112 235 108 243 105 M236 112 C243 121 249 125 256 126" fill="none" stroke="#e9ffc4" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>
      </g>`;
  }

  function highlightsSVG(apple, uid) {
    const p = apple.palette;
    const r = apple.rarity;
    return `<g>
      <ellipse cx="149" cy="183" rx="16" ry="33" transform="rotate(24 149 183)" fill="#fff" opacity=".32" filter="url(#${uid}-blur4)"/>
      <path d="M120 201 C128 172 149 155 174 149" fill="none" stroke="#fff" stroke-width="${r === 'R' ? 7 : 8}" stroke-linecap="round" opacity=".28"/>
      <ellipse cx="145" cy="177" rx="4.4" ry="12.5" transform="rotate(24 145 177)" fill="#fff" opacity=".8"/>
      <path d="M108 236 C126 286 158 318 196 332" fill="none" stroke="${p.accent}" stroke-width="${r === 'UR' ? 3 : 2.2}" stroke-linecap="round" opacity="${r === 'R' ? .42 : .55}"/>
      <path d="M105 219 C106 250 113 276 124 298" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".25"/>
    </g>`;
  }

  /* ───────────── ribbon / bells ───────────── */

  function ribbonSVG(apple, uid) {
    if (apple.rarity !== 'SSR' && apple.rarity !== 'UR') return '';
    const p = apple.palette;
    const metal = `url(#${uid}-metal)`;
    return `<g class="a-ribbon">
      <g clip-path="url(#${uid}-clip)">
        <path d="M86 282 C136 310 264 310 314 282 L314 299 C264 328 136 328 86 299 Z" fill="${p.ribbon}"/>
        <path d="M91 287 C140 314 260 314 309 287" fill="none" stroke="${metal}" stroke-width="2.2" opacity=".85"/>
        <path d="M92 302 C140 329 260 329 308 302" fill="none" stroke="${metal}" stroke-width="1.6" opacity=".65"/>
      </g>
      <g transform="translate(200 306)">
        <path d="M0 0 C-18 -18 -48 -22 -58 -6 C-48 10 -20 12 0 0 Z" fill="${p.ribbon}" stroke="${metal}" stroke-width="1.8"/>
        <path d="M0 0 C18 -18 48 -22 58 -6 C48 10 20 12 0 0 Z" fill="${p.ribbon}" stroke="${metal}" stroke-width="1.8"/>
        <path d="M-3 4 C-12 22 -22 36 -38 44 L-27 47 C-15 34 -7 18 2 8 Z" fill="${p.ribbonDark}" stroke="${metal}" stroke-width="1.5"/>
        <path d="M3 4 C12 22 22 36 38 44 L26 48 C15 34 7 18 -2 8 Z" fill="${p.ribbonDark}" stroke="${metal}" stroke-width="1.5"/>
        <circle r="9" fill="${metal}" stroke="${p.accent}" stroke-width="1.2"/>
        <use href="#${uid}-star" transform="scale(.42)" fill="${p.ribbonDark}"/>
      </g>
    </g>`;
  }

  function bellSVG(uid, p, x, y, scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-11 11 C-11 0 -8 -11 0 -11 C8 -11 11 0 11 11 C6 6 -6 6 -11 11 Z" fill="url(#${uid}-metal)" stroke="${p.accent}" stroke-width="1.1"/>
      <path d="M0 -11 L0 -17" fill="none" stroke="url(#${uid}-metal)" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="0" cy="15" r="3.2" fill="${p.metalDark}"/>
      <path d="M-7 6 C-3 2 3 2 7 6" fill="none" stroke="#fff" stroke-width="1" opacity=".55"/>
      <circle cx="0" cy="0" r="1.5" fill="${p.accent}" opacity=".9"/>
    </g>`;
  }

  function foregroundExtras(apple, uid) {
    const p = apple.palette;
    const m = apple.motif;
    let s = '';

    if (m === 'green') {
      s += `<g>
        <ellipse cx="148" cy="243" rx="5.5" ry="7.2" transform="rotate(35 148 243)" fill="#fff" opacity=".78"/>
        <ellipse cx="146.5" cy="240.5" rx="1.6" ry="2.1" fill="#fff"/>
        <ellipse cx="162" cy="254" rx="2.4" ry="3.1" transform="rotate(30 162 254)" fill="#fff" opacity=".68"/>
        <ellipse cx="260" cy="201" rx="3" ry="4" transform="rotate(28 260 201)" fill="#fff" opacity=".63"/>
      </g>`;
    }

    if (m === 'candy') {
      s += `<use href="#${uid}-star" transform="translate(201 49) scale(.4)" fill="${p.accent}"/>
        <use href="#${uid}-star" transform="translate(181 88) scale(.22)" fill="#fff" opacity=".8"/>
        <use href="#${uid}-star" transform="translate(224 70) scale(.16)" fill="#fff" opacity=".7"/>`;
    }

    if (m === 'frostbell') {
      s += `<path d="M267 104 C286 120 288 148 294 170" fill="none" stroke="url(#${uid}-metal)" stroke-width="2" stroke-linecap="round" opacity=".9"/>
        ${bellSVG(uid, p, 295, 174, .86)}`;
    }

    if (m === 'bell') {
      s += `<path d="M268 102 C291 118 298 145 303 158" fill="none" stroke="url(#${uid}-metal)" stroke-width="2.2" stroke-linecap="round"/>
        ${bellSVG(uid, p, 303, 164, 1.08)}`;
    }

    if (m === 'wishgold') {
      s += `<path d="M-5 4 C-12 20 -18 34 -26 44" fill="none" stroke="url(#${uid}-metal)" stroke-width="1.6" transform="translate(200 306)"/>
        ${bellSVG(uid, p, 171, 352, .74)}
        ${bellSVG(uid, p, 229, 352, .74)}`;
    }

    if (m === 'night') {
      s += `<g transform="translate(200 306)">
          <path d="M-4 8 L-11 30 L-3 27 L0 40 L3 27 L11 30 L4 8 Z" fill="url(#${uid}-metal)" opacity=".95"/>
          <use href="#${uid}-star" transform="translate(0 25) scale(.34)" fill="${p.accent}"/>
        </g>`;
    }

    if (m === 'caramel') {
      s += `<use href="#${uid}-star" transform="translate(202 90) scale(.28)" fill="${p.accent}" opacity=".9"/>
        <use href="#${uid}-star" transform="translate(166 116) scale(.2)" fill="#fff" opacity=".8"/>
        <use href="#${uid}-star" transform="translate(240 104) scale(.22)" fill="#fff" opacity=".75"/>`;
    }

    if (m === 'flower') {
      s += `${flowerMark(236, 121, .95, p.accent, p.glow, .9)}
        ${flowerMark(169, 113, .62, '#fff8e6', p.glow, .78)}
        ${flowerMark(287, 183, .5, p.accent, p.glow, .65)}
        ${flowerMark(126, 176, .42, '#fff8e6', p.glow, .6)}`;
    }

    if (m === 'berry') {
      s += `<g>
          <path d="M237 127 C247 113 261 108 276 112" fill="none" stroke="${p.leafDark}" stroke-width="2" stroke-linecap="round"/>
          <path d="M249 122 C247 111 254 103 265 101 C264 111 260 119 253 126 Z" fill="#3e7a4c"/>
          ${berryMark(252, 130, 5.6, p.ribbon)}
          ${berryMark(266, 121, 5, p.glow)}
          ${berryMark(274, 132, 4.4, p.glow)}
          ${berryMark(239, 140, 4, p.ribbon)}
        </g>`;
    }

    if (m === 'mint') {
      s += `<g fill="none" stroke="#e9fffb" stroke-linecap="round" opacity=".6">
          <use href="#${uid}-flake" transform="translate(251 113) scale(.52)"/>
          <use href="#${uid}-flake" transform="translate(146 171) scale(.34)"/>
        </g>`;
    }

    if (m === 'mulled') {
      s += `<g transform="translate(123 302) rotate(-12)">
          <circle r="17" fill="#ffb35e" opacity=".65"/>
          <circle r="17" fill="none" stroke="#ffe2ad" stroke-width="2" opacity=".8"/>
          <path d="M-17 0 H17 M0 -17 V17 M-12 -12 L12 12 M-12 12 L12 -12" fill="none" stroke="#ffe9c4" stroke-width="1.1" opacity=".72"/>
        </g>
        <g transform="translate(285 162) rotate(20)">
          <use href="#${uid}-star" transform="scale(.6)" fill="#ffd58a" opacity=".85"/>
        </g>`;
    }

    if (m === 'maple') {
      s += `${mapleMark(252, 105, -18, .56, '#ffd27a', '#fff0c8', .9)}
        ${mapleMark(132, 172, 35, .42, p.accent, '#fff0c8', .85)}`;
    }

    if (m === 'holly') {
      s += `${hollySprig(266, 108, -22, .68, p.ribbon, 1)}
        ${hollySprig(132, 110, 206, .6, p.ribbon, .95)}`;
    }

    if (m === 'yuletide') {
      s += `${hollySprig(268, 102, -26, .78, p.ribbon, 1)}
        ${hollySprig(132, 108, 208, .7, p.ribbon, .95)}
        <use href="#${uid}-star" transform="translate(306 150) scale(.34)" fill="${p.accent}"/>
        <use href="#${uid}-star" transform="translate(94 160) scale(.28)" fill="${p.accent}"/>`;
    }

    if (m === 'dawn') {
      const sunRays = Array.from({ length: 8 }, (_, i) => (
        `<line x1="0" y1="-12" x2="0" y2="-17" transform="rotate(${i * 45})"/>`
      )).join('');
      s += `<g transform="translate(268 104)">
          <circle r="8" fill="url(#${uid}-metal)" stroke="${p.accent}" stroke-width="1"/>
          <g stroke="${p.accent}" stroke-width="1.5" stroke-linecap="round" opacity=".85">${sunRays}</g>
          <circle r="3.2" fill="${p.glow}"/>
        </g>
        <use href="#${uid}-star" transform="translate(132 92) scale(.34)" fill="${p.accent}"/>`;
    }

    return s;
  }

  /* ───────────── front sparkles ───────────── */

  function frontSparkles(apple, uid) {
    const p = apple.palette;
    const r = apple.rarity;
    const stars = {
      R: [],
      SR: [
        [63, 119, .5, '#fff', .85, 0], [338, 213, .55, p.accent, .8, .7],
        [82, 290, .45, '#fff', .8, 1.2], [319, 310, .5, p.accent, .85, .4]
      ],
      SSR: [
        [59, 107, .62, '#fff', .85, 0], [343, 97, .55, p.accent, .85, .6],
        [28, 241, .5, '#fff', .8, 1.1], [355, 266, .5, p.accent, .8, .3],
        [88, 323, .6, '#fff', .85, 1.4], [306, 333, .55, p.accent, .85, .2],
        [126, 55, .4, '#fff', .75, .9]
      ],
      UR: [
        [35, 82, .78, '#fff', .9, 0], [360, 77, .65, p.accent, .9, .6],
        [20, 207, .55, '#fff', .82, 1.2], [379, 228, .52, p.accent, .85, 1.0],
        [52, 324, .68, '#fff', .92, .4], [343, 329, .73, p.accent, .92, .8],
        [104, 36, .48, '#fff', .75, 1.4], [301, 38, .5, p.accent, .8, .3],
        [194, 378, .45, '#fff', .65, 1.0]
      ]
    }[r];

    const snow = {
      R: [],
      SR: [[72, 134, .65, '#fff', .7, .4]],
      SSR: [[64, 296, .8, '#fff', .7, .2], [335, 120, .7, p.accent, .7, .9]],
      UR: [[56, 148, .95, '#fff', .8, .1], [345, 290, .8, p.accent, .8, .7], [102, 352, .6, '#fff', .7, .3]]
    }[r];

    return twinkleStars(uid, stars) + flakes(uid, snow);
  }

  /* ───────────── assemble ───────────── */

  function frontBase(apple, uid) {
    const p = apple.palette;
    const r = apple.rarity;

    let s = '';
    s += foliage(apple, uid);
    s += `<path d="${BODY}" fill="url(#${uid}-body)"/>`;
    s += `<path d="${BODY}" fill="url(#${uid}-bodyShade)"/>`;
    s += skinOverlay(apple, uid);
    s += `<path d="${BODY}" fill="none" stroke="url(#${uid}-rim)" stroke-width="${r === 'UR' ? 2.6 : 2}" opacity=".55"/>`;
    s += `<g clip-path="url(#${uid}-clip)"><path d="M178 155 C186 167 215 167 223 155 C210 146 191 146 178 155 Z" fill="#000" opacity=".22"/></g>`;
    s += highlightsSVG(apple, uid);
    s += snowCapSVG(apple, uid);
    s += ribbonSVG(apple, uid);
    s += foregroundExtras(apple, uid);
    s += crownSVG(apple, uid);
    s += frontSparkles(apple, uid);
    return s;
  }

  function appleArt(apple, uid) {
    return `<svg class="apple-svg r-${apple.rarity}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${apple.name}">
      <defs>${buildDefs(apple, uid)}</defs>
      ${backDecor(apple, uid)}
      ${frontBase(apple, uid)}
    </svg>`;
  }

  global.AppleArt = {
    RARITY_META,
    RARITY_ORDER,
    APPLES,
    APPLE_MAP,
    FEATURED_ID,
    appleArt
  };
})(window);
