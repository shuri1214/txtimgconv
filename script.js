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

// サムネ追加
function addThumbnail(dataUri) {
  const img = document.createElement('img');
  img.src = dataUri;
  thumbnails.appendChild(img);
}

// 画像・サムネをリセット
function resetImages() {
  images.length = 0;
  thumbnails.innerHTML = '';
}

// ===== 画像入力 =====

// 画像ペースト（PC / 一部iPad）
document.getElementById('paste').addEventListener('paste', e => {
  if (!e.clipboardData) return;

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

// file input（iPad / 保険）
const imageInput = document.getElementById('imageInput');
if (imageInput) {
  imageInput.addEventListener('change', e => {
    const files = e.target.files;

    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;

      const reader = new FileReader();
      reader.onload = () => {
        images.push(reader.result);
        addThumbnail(reader.result);
      };
      reader.readAsDataURL(file);
    }

    // 同じ画像を再選択できるように
    e.target.value = '';
  });
}

// ===== JSON生成・出力 =====

document.getElementById('generate').addEventListener('click', async () => {
  let content = document.getElementById('content').value;

  // 固定文字列除去
  content = content.replaceAll(REMOVE_STRING, '').trim();

  const filename = generateFilename();

  const json = {
    version: "1.0",
    filename,
    content,
    img: images
  };

  const jsonString = JSON.stringify(json, null, 2);

  // 画面表示
  document.getElementById('output').value = jsonString;

  // クリップボードへコピー（失敗してもOK）
  try {
    await navigator.clipboard.writeText(jsonString);
  } catch (e) {
    console.warn('Clipboard copy failed:', e);
  }

  // ===== Share対応（iPad / iOS / 対応ブラウザ）=====
  let shared = false;

  if (navigator.share && navigator.canShare) {
    try {
      const file = new File(
        [jsonString],
        filename,
        { type: 'application/json' }
      );

      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'JSON Export'
        });
        shared = true;
      }
    } catch (e) {
      console.warn('Share failed:', e);
    }
  }

  // ===== フォールバック：自動ダウンロード =====
  if (!shared) {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
  }

  // 出力後に画像リセット
  resetImages();
});

// ===== JSONへジャンプ =====

document.getElementById('jumpToJson').addEventListener('click', () => {
  document.getElementById('jsonTitle').scrollIntoView({
    behavior: 'smooth'
  });
});
