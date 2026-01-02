const images = [];

const pasteArea = document.getElementById('paste');
const generateBtn = document.getElementById('generate');
const outputArea = document.getElementById('output');
const jumpBtn = document.getElementById('jumpToJson');

/**
 * yyyyMMddHHmmss を生成
 */
function generateTimestamp() {
  const d = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  return (
    d.getFullYear() +
    pad(d.getMonth() + 1) +
    pad(d.getDate()) +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    pad(d.getSeconds())
  );
}

/**
 * ISO文字列（JSON用）
 */
function generateISOTime() {
  return new Date().toISOString();
}

/**
 * ペースト処理（画像）
 */
pasteArea.addEventListener('paste', (e) => {
  const items = e.clipboardData.items;

  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      const reader = new FileReader();

      reader.onload = () => {
        images.push(reader.result);

        // サムネ表示
        const img = document.createElement('img');
        img.src = reader.result;
        img.style.maxWidth = '120px';
        img.style.margin = '4px';
        pasteArea.appendChild(img);
      };

      reader.readAsDataURL(file);
    }
  }
});

/**
 * JSON生成
 */
generateBtn.addEventListener('click', async () => {
  let content = document.getElementById('content').value;

  // <@&数字> をすべて削除
  content = content.replace(/<@&\d+>/g, '').trim();

  const timestamp = generateTimestamp();
  const postedAt = generateISOTime();

  const json = {
    source: 'manual_web',
    posted_at: postedAt,
    content,
    img: images
  };

  const jsonText = JSON.stringify(json, null, 2);
  outputArea.value = jsonText;

  // ファイル名
  const filename = `txtimg_${timestamp}.json`;

  // ダウンロード
  const blob = new Blob([jsonText], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);

  // Clipboard にコピー
  try {
    await navigator.clipboard.writeText(jsonText);
  } catch (e) {
    console.warn('Clipboard copy failed');
  }

  // Share API（iPad / iPhone / 対応ブラウザ）
  if (navigator.share) {
    try {
      await navigator.share({
        title: filename,
        text: jsonText
      });
    } catch (_) {}
  }

  // リセット
  images.length = 0;
  pasteArea.innerHTML = 'ここに画像を貼り付け（Ctrl+V）';
});

/**
 * JSONへジャンプ
 */
jumpBtn.addEventListener('click', () => {
  document.getElementById('jsonTitle').scrollIntoView({ behavior: 'smooth' });
});
