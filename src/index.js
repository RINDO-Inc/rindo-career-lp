/**
 * career.rinroad.com — 静的サイト配信 + MetaコンバージョンAPI（サーバー側計測）
 *
 * なぜ必要か:
 *   ブラウザのMetaピクセルは広告ブロッカーやiOSの追跡制限で送信が落ちる。
 *   実測では面談予約の4〜6割しかMetaに届いていなかった。
 *   サーバー側から直接送ることで、この取りこぼしを埋める。
 *
 * 二重計上を避ける設計:
 *   ブラウザ側(GTM)が送っているのは PageView のみ。
 *   サーバー側は Schedule / Contact という別のイベント名で送る。
 *   名前が違うので重複しない。既存のカスタムコンバージョン（PageViewベース）は
 *   そのまま残り、サーバー側の新しい数字と並べて比較できる。
 *
 * 個人情報の扱い:
 *   /thanks/ にはSpirが予約者の氏名・メール・MeetのURLをクエリで付けてくる。
 *   event_source_url は必ずクエリを落としてから送る（下の cleanUrl）。
 */

const PIXEL_ID = '2006133543426736';
const API_VERSION = 'v23.0';

// 計測対象のパスと、そのとき送るイベント名
const TRACKED = {
  '/thanks': 'Schedule',  // 面談予約の完了
  '/line': 'Contact',     // 公式LINEへの遷移
};

function matchPath(pathname) {
  const p = pathname.replace(/\/+$/, '') || '/';
  return TRACKED[p] || null;
}

/** クエリとハッシュを落としたURL。予約者の個人情報が混ざるため必須。 */
function cleanUrl(url) {
  return url.origin + url.pathname;
}

/** Cookieから1件取り出す */
function readCookie(header, name) {
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

async function sendEvent(request, url, eventName, token) {
  const cookie = request.headers.get('cookie');
  const userData = {
    client_ip_address: request.headers.get('cf-connecting-ip') || undefined,
    client_user_agent: request.headers.get('user-agent') || undefined,
  };
  // _fbp / _fbc はMetaが自分で発行するCookie。送るとマッチ率が大きく上がる。
  const fbp = readCookie(cookie, '_fbp');
  const fbc = readCookie(cookie, '_fbc');
  if (fbp) userData.fbp = fbp;
  if (fbc) userData.fbc = fbc;

  const payload = {
    data: [
      {
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: crypto.randomUUID(),
        action_source: 'website',
        event_source_url: cleanUrl(url),
        user_data: userData,
      },
    ],
  };

  const res = await fetch(
    `https://graph.facebook.com/${API_VERSION}/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok) {
    // 失敗してもページ表示には影響させない。ログだけ残す。
    console.log('CAPI failed', res.status, (await res.text()).slice(0, 300));
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const response = await env.ASSETS.fetch(request);

    const eventName = matchPath(url.pathname);
    const token = env.META_CAPI_TOKEN;

    // ページが正常に返り、対象パスで、トークンがあるときだけ送る。
    // ページの配信はCAPIの成否を待たない（waitUntilで裏側に逃がす）。
    if (eventName && token && response.status === 200 && request.method === 'GET') {
      ctx.waitUntil(sendEvent(request, url, eventName, token).catch(() => {}));
    }

    return response;
  },
};
