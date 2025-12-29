// ===== 設定 =====

// 画像（Data URI）配列
const images = [];

// サムネ表示領域
const thumbnails = document.getElementById('thumbnails');

// 除去したい固定文字列
const REMOVE_STRING = '<@&1051821718383112222>';

// ===== ユーティリティ =====

// ファイル名生成
function generateFilename() {
  const now = new Date();
  const pad = n => n.toString().padStart(2, '0');

  const y = now.getFullYear();
  const m = pad(now.getMonth() + 1);
  const d = pad(now.getDate());
  const h = pad(now.getHours());
  const n = pad(now.getMinutes());
  const s = pad(now.getSeconds());

  return `snacchan_commentary_${y}${m}${d}${h}${n}${s}.json`;
}

// サムネを追加表示
function addThumbnail(dataUri) {
  const img = document.createElement('img');
  img.src = dataUri;
  thumbnails.appendChild(img);
}

// サムネと画像配列をリセット
function resetImages() {
  images.length = 0;
  thumbnails.innerHTML = '';
}

// ===== イベント =====

// 画像ペースト処理
document.getElementById('paste').addEventListener('paste', e => {
  for (const item of e.clipboardData.items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      const reader = new FileReader();

      reader.onload = () => {
        images.push(reader.result);
        addThumbnail(reader.result);
      };

      reader.readAsDataURL(file);
    }
  }
});

// JSON生成・DL・コピー
document.getElementById('generate').addEventListener('click', async () => {
  let content = document.getElementById('content').value;

  // 固定文字列を除去
  content = content.replaceAll(REMOVE_STRING, '').trim();

  const filename = generateFilename();

  const json = {
    filename,
    content,
    img: images
  };

  const jsonString = JSON.stringify(json, null, 2);

  // 表示
  document.getElementById('output').value = jsonString;

  // クリップボードへコピー
  try {
    await navigator.clipboard.writeText(jsonString);
  } catch (e) {
    console.warn('Clipboard copy failed:', e);
  }

  // 自動ダウンロード
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);

  // 画像リセット（出力後）
  resetImages();
});

// JSON欄へジャンプ
document.getElementById('jumpToJson').addEventListener('click', () => {
  document.getElementById('jsonTitle').scrollIntoView({
    behavior: 'smooth'
  });
});
