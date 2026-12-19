/* ============================================================================
   script.js … このサイトの「動き」をまとめたファイル
   中身は上から順に5つのまとまりに分かれています。
     1. 作品データ（WORKS）        … 作品を増やす・説明を直すのはここだけ
     2. 小さな道具（画像URLの組み立てなど。他のまとまりから使います）
     3. ギャラリー（タイルを並べる・カテゴリで絞り込む）
     4. 拡大表示（タイルを押すと開く窓）
     5. お問い合わせの受付デモ／メニューの下線／スクロールで動きを出す／読み込めない写真を隠す
   ========================================================================= */

/* ============================================================================
   1. 作品データ
   1行＝1作品です。増やすときは最後の行をコピーして、中身を書き換えてください。
     id       作品を見分けるための名前（半角英数・他の作品と重複しないように）
     title    作品名
     cat      カテゴリ（GALLERY の絞り込みボタンはこの種類から自動で作られます）
     tags     タグ（タイルの下に #つきで並びます）
     imgs     画像。1枚目がタイルの画像、2枚目以降は拡大表示で左右に送れます
              ・"images/〜"  … portfolio/images/ に置いた画像
              ・"s-〜"       … 既存のSTUDIO版ポートフォリオの画像（ネット経由）
              ・"https://〜" … そのままURLとして使います
     period   制作期間 / role 担当範囲 / tools 使用技術・道具
     intent   制作意図 / points 工夫した点 / link 公開URL
   まだ本人に確認が取れていない項目は「要記入」のままにしておきます（赤字で出ます）。
   画像が縦長か横長かは読み込んだときに自動で判断するので、指定はいりません。
   ========================================================================= */
const WORKS = [
  {
    id: "banner",
    title: "広告バナー",
    cat: "バナー",
    tags: ["バナー", "グラフィック"],
    imgs: ["images/travel-fv.jpg"],
  },
  {
    id: "lp",
    title: "ランディングページ（LP）",
    cat: "LP",
    tags: ["LP", "Webデザイン"],
    imgs: [
      "images/yoga-fv.jpg",
      "s-4066x16143_v-frms_webp_702b6c71-415c-4c9f-82c6-9fee4c0e0f65",
      "s-4065x16587_v-frms_webp_8fbbdf72-449f-40d0-8028-22d02b5dd370",
    ],
    period: "３週間～４週間",
    role: "LPデザイン",
    tools: "Figma、画像生成AI",
    intent: "オンラインスクール課題として、ヨガ教室のLPを制作しました。",
    points:
      "視覚的に分かりやすい構成とヨガの雰囲気を伝えるデザインを意識しました。FVに関しては、サイトを見ただけで、ヨガ教室のイメージが伝わるように、写真の選定や文字の配置を工夫しました。",
  },
  {
    id: "origin-coffee",
    title: "ORIGIN COFFEE EC_site",
    cat: "ECサイト",
    tags: ["ECサイト", "Webデザイン"],
    imgs: ["s-1312x809_v-fms_webp_6e10f4c0-b373-4817-9ce7-97691333cb3a"],
    period: "2週間～3週間",
    role: "Web制作（デザイン・コーディング）",
    tools: "html/css、JavaScript、Figma、VScode、ClodeCode",
    intent:
      "ユーザー視点を考慮した制作に打ち込みたいと感じたため、私が好きなコーヒーのECサイトを制作しました。",
    points:
      "購入したい人が迷わず買えるように、商品情報を整理して見せることに注力しました。スマホでの見え方も意識して、画像や文字の大きさを調整しました。",
    link: "https://ibukihirata.github.io/coffee_shop/",
  },
];

/* ============================================================================
   2. 小さな道具
   ========================================================================= */

// STUDIO版ポートフォリオの画像置き場（WORKS の "s-〜" はここの画像です）
const IMG_BASE =
  "https://storage.googleapis.com/studio-design-asset-files/projects/BVqX0GVRqR/";

// 作品データに imgs を書き忘れても止まらないよう、空の並びを入れておく
WORKS.forEach((work) => {
  if (!work.imgs) work.imgs = [];
  if (!work.tags) work.tags = [];
});

// id から要素を取ってくる短い書き方（$("stage") = document.getElementById("stage")）
const $ = (id) => document.getElementById(id);

/**
 * 画像の住所（URL）を組み立てる
 * @param {string} name WORKS に書いたファイル名
 * @param {"small"|"large"} size small＝一覧用の軽い画像／large＝拡大用
 */
function imageURL(name, size) {
  // "http〜" で始まるURL、"〜.jpg" のように拡張子つきのファイル名はそのまま使う
  const isReadyToUse = /^https?:/.test(name) || /\.\w+$/.test(name);
  if (isReadyToUse) return name;
  // それ以外は STUDIO の画像置き場のファイル名として組み立てる
  return IMG_BASE + name + (size === "small" ? "_small.webp" : ".webp");
}

/**
 * 「要記入」を赤字にして dd などに入れる。
 * 文章はそのまま文字として扱うので、記号が入っていても崩れません。
 */
function fillText(element, text) {
  element.textContent = "";
  // 「要記入」で区切り、間に赤字の span をはさむ
  String(text)
    .split("要記入")
    .forEach((part, i) => {
      if (i > 0) {
        const todo = document.createElement("span");
        todo.className = "todo";
        todo.textContent = "要記入";
        element.append(todo);
      }
      if (part) element.append(document.createTextNode(part));
    });
}

/** 拡大表示の1項目（見出しの dt と中身の dd）を、まとめて出したり隠したりする */
function showDetail(dd, show) {
  dd.hidden = !show;
  const dt = dd.previousElementSibling; // すぐ上にある見出し（制作期間 など）
  if (dt) dt.hidden = !show;
}

/**
 * 中身が書かれている項目だけを表示する。
 * 作品データにその項目を書いていないときは、見出しごと消します
 * （書かないと「undefined」と表示されてしまうため）。
 */
function setDetail(dd, text) {
  const hasText =
    text !== undefined && text !== null && String(text).trim() !== "";
  showDetail(dd, hasText);
  if (hasText) fillText(dd, text);
  else dd.textContent = "";
}

/** 画像が用意できていない・読み込めないときに出す「画像準備中」の枠を作る */
function createPlaceholder() {
  const box = document.createElement("span");
  box.className = "ph";
  box.textContent = "画像準備中";
  return box;
}

/**
 * 読み込んだ画像の実寸を見て、縦長（LPのページ全体など）か横長かで見せ方を変える。
 * 縦が横の1.6倍より長ければ「long」として扱います。
 */
function adjustShape(img) {
  const box = img.closest(".thumb, .stage");
  if (!box || !img.naturalWidth) return;

  const isLong = img.naturalHeight / img.naturalWidth > 1.6;
  box.classList.toggle("long", isLong);

  if (box.classList.contains("stage")) {
    // 横長は窓の中に収める（fit）、縦長は幅いっぱいにして中でスクロールさせる
    box.classList.toggle("fit", !isLong);
    $("scrollHint").hidden = !isLong;
  }
}

/* ============================================================================
   3. ギャラリー（タイルを並べる／カテゴリで絞り込む）
   ========================================================================= */

// 絞り込みボタンの一覧。WORKS の cat を重ねずに集めて、先頭に「すべて」を置く
const CATEGORIES = ["すべて", ...new Set(WORKS.map((work) => work.cat))];
let currentCategory = "すべて"; // いま選ばれているカテゴリ

/** 作品1つぶんのタイルを、index.html のひな形（template）から作る */
function createCard(work) {
  const card = $("cardTemplate").content.firstElementChild.cloneNode(true);
  card.dataset.id = work.id; // どの作品のタイルかを覚えさせる（押したときに使う）

  // 画像（1枚目）。読み込めなかったら消して、裏の「画像準備中」を見せる
  const img = card.querySelector("img");
  if (work.imgs.length) {
    img.src = imageURL(work.imgs[0], "small");
    img.alt = work.title + "のサムネイル";
    img.addEventListener("load", () => {
      adjustShape(img);
      // 写真が出たら、裏の「画像準備中」の枠は用済みなので消します。
      // 残しておくと、写真の上下左右のすき間から下地が見えてしまいます。
      const placeholder = card.querySelector(".ph");
      if (placeholder) placeholder.remove();
    });
    img.addEventListener("error", () => img.remove());
  } else {
    img.remove();
  }

  // 画像が2枚以上ある作品にだけ「○枚」のバッジを出す
  const count = card.querySelector(".count");
  if (work.imgs.length > 1) count.textContent = work.imgs.length + "枚";
  else count.remove();

  // 文字（カテゴリ・作品名・タグ）
  card.querySelector(".cat").textContent = work.cat;
  card.querySelector(".name").textContent = work.title;
  const tags = card.querySelector(".tags");
  work.tags.forEach((tag) => {
    const span = document.createElement("span");
    span.textContent = tag;
    tags.append(span);
  });

  return card;
}

/** 絞り込みボタンとタイルを描き直す（カテゴリを押すたびに呼ばれます） */
function renderGallery() {
  const shown = WORKS.filter(
    (work) => currentCategory === "すべて" || work.cat === currentCategory,
  );

  // 絞り込みボタン
  $("filters").textContent = "";
  CATEGORIES.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = category;
    button.dataset.category = category;
    if (category === currentCategory) button.classList.add("on");
    $("filters").append(button);
  });

  // タイル
  $("workList").textContent = "";
  shown.forEach((work) => $("workList").append(createCard(work)));
}

// 絞り込みボタンが押されたとき：選んだカテゴリを覚えて描き直す
$("filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  currentCategory = button.dataset.category;
  renderGallery();
});

// タイルが押されたとき：その作品の拡大表示を開く
$("workList").addEventListener("click", (event) => {
  const card = event.target.closest(".card");
  if (card) openWork(card.dataset.id);
});

renderGallery(); // 最初の表示

/* ============================================================================
   4. 拡大表示（ライトボックス）
   いま開いている作品と、何枚目を見ているかを viewing で覚えておきます。
   ========================================================================= */
let viewing = null; // { work: 作品, index: 表示中の画像の番号 } ／ 閉じているときは null

/** 拡大表示を開く */
function openWork(id) {
  const work = WORKS.find((item) => item.id === id);
  if (!work) return;
  viewing = { work, index: 0 };

  // 右下の説明（制作期間など）。書かれていない項目は見出しごと隠します。
  $("dialogCat").textContent = work.cat;
  $("dialogTitle").textContent = work.title;
  setDetail($("dialogPeriod"), work.period);
  setDetail($("dialogRole"), work.role);
  setDetail($("dialogTools"), work.tools);
  setDetail($("dialogIntent"), work.intent);
  setDetail($("dialogPoints"), work.points);

  // リンクは、URLならクリックできるリンクにする。書かれていなければ項目ごと隠す
  if (/^https?:/.test(work.link)) {
    showDetail($("dialogLink"), true);
    const a = document.createElement("a");
    a.href = work.link;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = work.link;
    $("dialogLink").textContent = "";
    $("dialogLink").append(a);
  } else {
    setDetail($("dialogLink"), work.link);
  }

  // 画像が2枚以上のときだけ、左右の矢印・枚数表示・下の小さな一覧を出す
  const hasMany = work.imgs.length > 1;
  $("imageCount").hidden = !hasMany;
  document
    .querySelectorAll("#workDialog .arw")
    .forEach((arrow) => (arrow.hidden = !hasMany));

  $("strip").textContent = "";
  if (hasMany) {
    work.imgs.forEach((name, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.go = i;
      button.setAttribute("aria-label", i + 1 + "枚目を見る");
      const img = document.createElement("img");
      img.src = imageURL(name, "small");
      img.alt = "";
      button.append(img);
      $("strip").append(button);
    });
  }

  $("workDialog").showModal();
  $("workDialog").scrollTop = 0;
  showImage(0);
}

/** 指定した番号の画像を大きく表示する（端まで行ったら反対側へ回ります） */
function showImage(index) {
  if (!viewing) return;
  const imgs = viewing.work.imgs;

  const stage = $("stage");
  stage.textContent = "";
  stage.scrollTop = 0;
  $("scrollHint").hidden = true; // 前の画像で出していたお知らせを消す

  if (!imgs.length) {
    // 画像がない作品のときは「画像準備中」の枠を出す
    stage.append(createPlaceholder());
    return;
  }

  viewing.index = (index + imgs.length) % imgs.length;
  stage.className = "stage fit"; // 縦長の画像なら adjustShape() が long に切り替える

  const img = document.createElement("img");
  img.src = imageURL(imgs[viewing.index], "large");
  img.alt = viewing.work.title;
  img.addEventListener("load", () => adjustShape(img));
  img.addEventListener("error", () => {
    stage.textContent = "";
    stage.append(createPlaceholder());
  });
  stage.append(img);

  $("imageCount").textContent = viewing.index + 1 + " / " + imgs.length;

  // 下の小さな一覧の、いま見ている1枚に枠を付ける
  $("strip")
    .querySelectorAll("button")
    .forEach((button, i) => {
      button.classList.toggle("on", i === viewing.index);
      button.setAttribute("aria-current", i === viewing.index);
    });
}

// 窓の中が押されたとき（閉じる／前後に送る／小さな一覧から選ぶ）
$("workDialog").addEventListener("click", (event) => {
  const dialog = $("workDialog");
  if (event.target === dialog) return dialog.close(); // 画像の外側（暗い所）を押した
  if (event.target.closest("[data-close]")) return dialog.close();

  const step = event.target.closest("[data-step]");
  if (step) return showImage(viewing.index + Number(step.dataset.step));

  const go = event.target.closest("[data-go]");
  if (go) return showImage(Number(go.dataset.go));
});

// 閉じたら「見ていた作品」を忘れる
$("workDialog").addEventListener("close", () => {
  viewing = null;
});

// 開いている間は矢印キーでも画像を送れる（閉じるのは Esc キー）
document.addEventListener("keydown", (event) => {
  if (!viewing || viewing.work.imgs.length < 2) return;
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault(); // 画像を送るだけで、ページは動かさない
  showImage(viewing.index + (event.key === "ArrowRight" ? 1 : -1));
});

/* ============================================================================
   5. そのほかの動き
   ========================================================================= */

/* --- メニューの下線 -----------------------------------------------------
   画面に入っているセクションを見張って、そのメニューに on を付けます。 */
function watchNav() {
  const links = document.querySelectorAll(".nav a");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) =>
          link.classList.toggle("on", link.hash === "#" + entry.target.id),
        );
      });
    },
    // 画面の上から40%あたりを通過したセクションを「いま見ている所」とみなす
    { rootMargin: "-40% 0px -55% 0px" },
  );

  links.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section) observer.observe(section);
  });
}
watchNav();

/* --- スマホ用：ハンバーガーメニューの開閉 ---------------------------------
   ボタンを押すたびに .nav-menu へ class="open" を付け外しします。
   項目を押したときは同じページ内の移動なので、押したら自動で閉じます。 */
function watchNavToggle() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-menu");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}
watchNavToggle();

/* --- スクロールしたらヘッダーに影を付ける ---------------------------------
   少しでも下にスクロールしたら header に class="scrolled" を付けます。
   見た目（影そのもの）は style.css の header.scrolled が担当します。 */
function watchHeaderScroll() {
  const header = document.querySelector("header");
  if (!header) return;

  const update = () => header.classList.toggle("scrolled", window.scrollY > 10);
  update(); // 読み込み直後、すでにスクロールされている場合にも対応
  window.addEventListener("scroll", update, { passive: true });
}
watchHeaderScroll();

/* --- スクロールで動きを出す（リビール演出） -------------------------------
   class="reveal" を付けた要素が画面に入ったら class="in" を足します。
   あとのふわっと動く見た目は style.css の .reveal / .reveal.in が担当します。 */
function watchReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        obs.unobserve(entry.target); // 一度出てきたら、もう監視しなくてよい
      });
    },
    { threshold: 0.15 }, // 要素の15%が見えたら「入った」とみなす
  );

  targets.forEach((target) => observer.observe(target));
}
watchReveal();

/* --- 表示できなかった写真を隠す -----------------------------------------
   class="hide-if-missing" を付けた画像が対象です（ネットにつながらない時など）。*/
document.querySelectorAll("img.hide-if-missing").forEach((img) => {
  const hide = () => {
    img.hidden = true;
  };
  img.addEventListener("error", hide);
  // JSが動く前に読み込みが終わっていた場合もここで確かめる
  if (img.complete && !img.naturalWidth) hide();
});

/* --- お問い合わせの受付デモ ---------------------------------------------
   入力 →（確認画面へ）→ 確認 →（この内容で送る）→ 完了 の3段です。
   送信はせず、ブラウザの localStorage に保存して desk.html から読みます。 */
const STORAGE_KEY = "pe_inquiries";
let inquiry = null; // 入力された内容を一時的に預かる場所

// 1段目：入力 →「確認画面へ」
$("contactForm").addEventListener("submit", (event) => {
  event.preventDefault(); // ページを再読み込みさせない（本当の送信はしない）

  inquiry = {
    name: $("name").value.trim(),
    mail: $("mail").value.trim(),
    body: $("body").value.trim(),
  };

  $("confirmName").textContent = inquiry.name;
  $("confirmMail").textContent = inquiry.mail;
  $("confirmBody").textContent = inquiry.body;

  showStep($("contactConfirm"));
});

// 2段目：「修正する」で入力に戻る
$("backButton").addEventListener("click", () => showStep($("contactForm")));

// 2段目：「この内容で送る」で受付番号を作って保存し、完了画面へ
$("sendButton").addEventListener("click", () => {
  const now = new Date();
  const ymd =
    now.getFullYear() +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");
  const random = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  const ticket = "PF-" + ymd + "-" + random;

  // これまでの分を読み出し、新しい1件を先頭に足して書き戻す
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    list = []; // 中身が壊れていたら空から始める
  }
  list.unshift({
    no: ticket,
    ...inquiry,
    at: now.toLocaleString("ja-JP"),
    checked: false,
  });

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    alert("保存できませんでした（ブラウザの設定をご確認ください）");
  }

  $("ticketNo").textContent = ticket;
  showStep($("contactDone"));
});

/** 入力・確認・完了のうち、渡された1つだけを表示する */
function showStep(step) {
  [$("contactForm"), $("contactConfirm"), $("contactDone")].forEach((box) => {
    box.hidden = box !== step;
  });
}
