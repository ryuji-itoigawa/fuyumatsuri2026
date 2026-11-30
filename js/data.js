/*
 * 名古屋店ふゆまつり2026 イベントデータ
 * ------------------------------------------------------------
 * 出典：https://realdgame.jp/shop/nagoya/events/winterfes2026/
 *       （2026年11月30日時点の公式ページを元に作成）
 * イベント情報は公式ページを正とします。変更があればこのファイルだけ直して再公開してください。
 *
 * - start      : "HH:MM"（24時間表記）
 * - duration   : 所要時間（分）。公式表記は「〜程度」
 * - end        : 公式に終了時刻の記載がある場合のみ指定。未指定なら start + duration で「目安」として表示
 * - summary    : 概要（公式ページの内容を要約。最終確認は公式ページで）
 * - notes      : 参加上の注意事項
 * - tentative  : true の場合「時間は仮」と表示（公式に時刻の記載がないもの）
 * - free       : true の場合「FREE（パス不要）」として表示。MY予定の重複チェック対象外
 * - lane/lanes : 同じ列に並べて表示するときの位置（0始まり）と分割数
 */

window.FES = {
  meta: {
    title: "名古屋店ふゆまつり2026",
    date: "2026-12-21",          // 開催日（JST）
    dateLabel: "2026年12月21日（月）",
    open: "11:30",               // 開場
    start: "11:45",              // 開演
    end: "21:45",                // 終演予定
    // タイムテーブルの表示範囲
    gridStart: "11:30",
    gridEnd: "21:45",
    // ヘッダー画像（公式キービジュアル／タイムテーブル画像 1920×1000）
    // assets/keyvisual.png があればそれを、無ければ公式サイト上の画像を表示します。
    keyVisual: "assets/keyvisual.jpg",
    keyVisualRemote: "https://realdgame.jp/shop/nagoya/wp-content/uploads/2025/11/TT_2026_v4.png",
  },

  // 並び順＝タイムテーブルの列の順（左から）
  halls: [
    { id: "h1", name: "ホール1", floor: "7階", color: "var(--hall1)", cell: "var(--hall1-cell)", edge: "var(--hall1-edge)" },
    { id: "h2", name: "ホール2", floor: "7階", color: "var(--hall2)", cell: "var(--hall2-cell)", edge: "var(--hall2-edge)" },
    { id: "h3", name: "ホール3", floor: "7階", color: "var(--hall3)", cell: "var(--hall3-cell)", edge: "var(--hall3-edge)" },
    { id: "loop", name: "館内周遊", floor: "", color: "var(--free)", cell: "var(--free-cell)", edge: "var(--free-edge)" },
  ],

  events: [
    // ---- 館内周遊（無料・時間内自由参加） ----
    {
      id: "free-i",
      hall: "loop",
      lane: 0, lanes: 2,
      free: true,
      title: "「I」からの挑戦状",
      type: "館内周遊型",
      start: "13:00",
      end: "19:00",
      summary: "館内のあちこちに隠された謎を探して解く周遊型イベント。看板や物に謎が隠れているかも。",
      condition: "パス不要・どなたでも参加可",
      notes: ["時間内はいつでも参加できます"],
      credit: "Bear's Wonder",
    },
    {
      id: "free-visitor",
      hall: "loop",
      lane: 1, lanes: 2,
      free: true,
      title: "少しリアルな来訪者 sideV",
      type: "体験型",
      start: "13:00",
      end: "19:00",
      summary: "怪しい来訪者たちに話しかけられ、やがて爆破予告が届く…。調査して犯人を見つけ出す体験型イベント。",
      condition: "パス不要・どなたでも参加可",
      notes: ["時間内はいつでも参加できます"],
      credit: "Bear's Wonder",
    },

    // ---- ホール1 ----
    {
      // ※公式タイムテーブル画像のみに掲載。時刻は画像から読み取った仮の値
      id: "h1-opening",
      hall: "h1",
      title: "オープニング",
      start: "12:00",
      duration: 45,
      tentative: true,
      summary: "ふゆまつり2026のオープニング。",
      notes: [],
    },
    {
      id: "h1-kentei",
      hall: "h1",
      title: "リアル脱出ゲーム名古屋店検定2026",
      start: "13:00",
      duration: 90,
      summary: "名古屋店のことをどれだけ知っているかを試すクイズイベント。成績上位者には認定証が贈られます。",
      notes: [],
    },
    {
      id: "h1-noukai",
      hall: "h1",
      title: "トークイベント「名古屋納会」",
      start: "15:00",
      duration: 60,
      summary: "スタッフと来場者で2026年を振り返る、ゆるやかなトークイベント。途中参加も歓迎です。",
      notes: [],
    },
    {
      id: "h1-ricordo",
      hall: "h1",
      title: "カフェ「RICORDO」",
      start: "16:30",
      duration: 60,
      summary: "好きな公演や作品の思い出をファン同士で語り合うカフェ。入退場自由です。",
      notes: ["入退場自由"],
      credit: "Bear's Wonder",
    },
    {
      id: "h1-shiritori",
      hall: "h1",
      title: "しりとり",
      start: "18:30",
      duration: 60,
      summary: "チームで挑むしりとりが、やがて魔王とのバトルに…。勝者には景品があるかもしれません。",
      notes: [],
      credit: "Bear's Wonder",
    },
    {
      // ※公式タイムテーブル画像のみに掲載。時刻は画像から読み取った仮の値
      id: "h1-ending",
      hall: "h1",
      title: "エンディング",
      start: "20:00",
      duration: 90,
      tentative: true,
      summary: "ふゆまつり2026のエンディング。",
      notes: [],
    },

    // ---- ホール2（同一公演・4回） ----
    ...["13:00", "14:45", "16:30", "18:15"].map((t, i) => ({
      id: `h2-taipa-${i + 1}`,
      hall: "h2",
      title: "タイパデスゲームからの脱出",
      subtitle: `${i + 1}回目`,
      start: t,
      duration: 60,
      summary: "タイムリープ×デスゲーム。妖精の力で時間を巻き戻しながら、制限時間5分のデスゲームからの脱出を目指します。",
      notes: ["各回、開始10分前から入場開始"],
      credit: "Bear's Wonder",
    })),

    // ---- ホール3 ----
    {
      id: "h3-nazoken",
      hall: "h3",
      title: "謎検2026秋を振り返る",
      start: "13:00",
      duration: 60,
      summary: "謎検2026秋の問題をスタッフが振り返ります。",
      notes: ["謎検2026秋の完全なネタバレを含みます"],
    },
    {
      id: "h3-sanpinel",
      hall: "h3",
      title: "オンラインゲーム生実況『古城サンピネルの66の懺悔』",
      start: "14:45",
      duration: 90,
      summary: "SCRAPのホラーゲームをスタッフが生実況プレイ。異変を探していきます。",
      notes: ["ネタバレを含みます"],
    },
    {
      id: "h3-jikan",
      hall: "h3",
      title: "オンラインゲーム生実況『時間旅行と7つの謎』",
      start: "17:30",
      duration: 105,
      summary: "スタッフ4名が朗読劇を演じながら謎を解いていきます。",
      notes: ["ネタバレを含みます"],
    },
  ],


  info: {
    tickets: [
      { label: "1DAYパスポート（前売）", value: "4,800円（税込）" },
      { label: "1DAYパスポート（当日）", value: "5,100円（税込）" },
    ],
    discounts: [
      { label: "6〜18歳", value: "−1,200円" },
      { label: "19〜22歳", value: "−450円" },
      { label: "6〜22歳（少年探偵SCRAP団料金）", value: "−2,400円" },
    ],
    purchase: [
      "スクラップチケット（スクチケ）で販売",
      "SCRAP団員先行：11月28日（土）12:00〜12月4日（金）23:59",
      "一般発売：12月5日（土）12:00〜",
      "前売券は前日23:59まで。前売完売の場合、当日券の販売はありません",
    ],
    passNote: "パスで7階の限定イベントすべてに参加できます。「I」からの挑戦状・少しリアルな来訪者 sideV は無料（パス不要）です。",
    venue: {
      name: "リアル脱出ゲーム名古屋店（イベントは7階で開催）",
      address: "〒460-0011 名古屋市中区大須4-1-71 矢場町中駒ビル",
      tel: "052-228-8561（営業時間のみ）",
      stations: [
        "地下鉄名城線「矢場町」駅 4番出口から徒歩5分",
        "地下鉄名城線・鶴舞線「上前津」駅 10番出口から徒歩7分",
      ],
      fromNagoya: [
        "名古屋 →（東山線 5分）→ 栄 →（名城線 左まわり 2分）→ 矢場町",
        "名古屋 →（東山線 5分）→ 伏見 →（鶴舞線 3分）→ 上前津",
      ],
      parking: "店舗専用の駐車場・駐輪場はありません。近隣の提携駐車場（名古屋パルコ第二駐車場・万松寺駐車場）で駐車料金サービスがあります（平日のみ。詳細は公式アクセスページ）。",
      accessUrl: "https://realdgame.jp/shop/nagoya/access/",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("名古屋市中区大須4-1-71 矢場町中駒ビル"),
    },
    cautions: [
      { h: "チケット", t: "参加者1名につき1枚必要です。記載の日付のみ有効。払い戻し・キャンセル不可、転売禁止。" },
      { h: "参加・入場", t: "各イベントは先着順です。同行者の分の場所取り・チケットの預かりはできません。" },
      { h: "年齢", t: "12歳以上推奨。小学生以下は18歳以上の保護者の同伴が必要で、参加する場合はチケットが必要です。未就学児は保護者1名につき1名まで無料。" },
      { h: "荷物・クローク", t: "お荷物はご自身で管理してください。必要に応じてクロークの利用をおすすめします。" },
      { h: "撮影・録音", t: "イベントごとに異なります。スタッフの案内に従ってください。" },
      { h: "言語", t: "日本語のみの対応です。" },
      { h: "中止のお知らせ", t: "店舗トピックスまたはSCRAPニュースでお知らせします。" },
    ],
    links: [
      { label: "イベント公式ページ", url: "https://realdgame.jp/shop/nagoya/events/winterfes2026/" },
      { label: "店舗公式サイト", url: "https://realdgame.jp/shop/nagoya/" },
      { label: "店舗公式X", url: "https://x.com/NC_nagoya" },
      { label: "よくある質問", url: "https://realdgame.jp/shop/nagoya/faq/" },
    ],
  },
};
