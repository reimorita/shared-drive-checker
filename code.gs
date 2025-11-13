/**
 * 共有ドライブのセキュリティ診断アドオン用GASコード
 * Google Workspace Add-on (Card Service) のUI構築と、
 * Drive Service/Drive APIを使用した共有ドライブの診断処理を実装しています。
 */

// --- グローバル定数 ---
// リンクや強調表示に使用するメインカラー
const TEXT_COLOR = '#3B78E7';

// アイコンURLの定数
const ICON = {
  VERIFIED: "https://storage.googleapis.com/shared-drive-checker/verified.png",
  COMPANY: "https://storage.googleapis.com/shared-drive-checker/company.png",
  OPEN_URL: "https://storage.googleapis.com/shared-drive-checker/open-url.png",
  TOP_IMAGE: "https://storage.googleapis.com/shared-drive-checker/health-check-top.png",
  LOGO: "https://storage.googleapis.com/shared-drive-checker/shared-drive-checker-logo.png",
  SPREADSHEET: "https://storage.googleapis.com/shared-drive-checker/spreadsheet.png",
  BACK: "https://storage.googleapis.com/shared-drive-checker/back.png"
};

// --- カードUI構築関数 ---

/**
 * ホームページ（トップ画面）全体を構築します。
 * @return {CardService.Card} 構築されたカードオブジェクト
 */
function buildHomepage() {
  // Card Builderを初期化し、ヘッダー、セクション、フッターを追加
  return CardService.newCardBuilder()
    .setHeader(createCardHeader('','共有ドライブのセキュリティ診断'))
    .addSection(createTopPageContentSection())
    .setFixedFooter(createExecuteBtnFooter())
    .build();
}

/**
 * トップ画面のコンテンツセクションを構築します。
 * @return {CardService.CardSection} 構築されたカードセクション
 */
function createTopPageContentSection() {
  return CardService.newCardSection()
    .addWidget(createTopImage())
    // 診断内容のタイトルと説明
    .addWidget(createTitleSection('セキュリティ診断', ICON.VERIFIED))
    .addWidget(createDescriptionText(getDiagnosisMessage()));
}

/**
 * 診断開始ボタンを含む固定フッターを作成します。
 * @return {CardService.FixedFooter} 診断開始ボタンが設定されたフッター
 */
function createExecuteBtnFooter() {
  return CardService.newFixedFooter()
    .setPrimaryButton(
      CardService.newTextButton()
          .setText("診断開始")
          .setOnClickAction(
              CardService.newAction()
                  .setFunctionName("startDiagnose"))); // startDiagnose関数を実行するアクションを設定
}

/**
 * トップ画面に表示する装飾画像を作成します。
 * @return {CardService.Image} 画像ウィジェット
 */
function createTopImage() {
  return CardService.newImage()
    .setAltText("共有ドライブのセキュリティ診断トップ画像")
    .setImageUrl(ICON.TOP_IMAGE);
}

/**
 * 診断内容の説明メッセージを生成します。
 * @return {string} HTMLを含む説明テキスト
 */
function getDiagnosisMessage() {
  let message = "あなたが所属する共有ドライブに対して、以下の項目のセキュリティ診断を行います。診断結果はスプレッドシートで出力されます。<br><br>";
  message += "① 社外共有メンバー数<br>";
  message += "② Gmailユーザー数<br><br>";
  return message;
}

/**
 * 有償版に関する説明メッセージを生成します。
 * @return {string} 説明テキスト
 */
function getTrialMessage() {
  return 'ドメインで保持する全ての共有ドライブの第一階層のメンバーをチェックする場合は、有償版の契約が必要です。<br><br>';
}

/**
 * 説明文用のDecoratedTextウィジェットを作成します。
 * @param {string} text - 表示するテキスト（HTMLタグを含む場合あり）
 * @return {CardService.DecoratedText} 装飾テキストウィジェット
 */
function createDescriptionText(text) {
 return CardService.newDecoratedText()
    .setText(text).setWrapText(true);
}

/**
 * DecoratedTextを使用して、タイトルセクションを作成します。
 * 外部リンクがある場合は、クリック可能なタイトルとエンドアイコンを設定します。
 * @param {string} text - タイトルテキスト
 * @param {string} iconUrl - 左側のアイコンURL
 * @param {string} [externalUrl] - クリック時に開く外部リンクURL (オプション)
 * @return {CardService.DecoratedText} 構築されたタイトルウィジェット
 */
function createTitleSection(text, iconUrl, externalUrl) {
  let title = CardService.newDecoratedText()
    .setWrapText(true)
    .setIconUrl(iconUrl);

  // テキストの色と太さを設定
  const coloredText = formatColoredBoldText(text, TEXT_COLOR);

  if(externalUrl) {
    // 外部リンクがある場合
    title.setEndIcon(CardService.newIconImage().setIconUrl(ICON.OPEN_URL))
         .setOpenLink(CardService.newOpenLink().setUrl(externalUrl))
         .setText(coloredText);
  } else {
    // 外部リンクがない場合
    title.setText(coloredText);
  }
  return title;
}

/**
 * テキストを指定色で太字にするHTML文字列を生成します。
 * @param {string} text - 元のテキスト
 * @param {string} color - 色コード (例: '#3B78E7')
 * @return {string} <font>タグと<b>タグで装飾されたHTML文字列
 */
function formatColoredBoldText(text, color) {
  return `<b><font color="${color}">${text}</font></b>`;
}

/**
 * カードヘッダーを作成します。
 * @param {string} title - タイトル
 * @param {string} subtitle - サブタイトル
 * @param {string} [imgUrl] - ヘッダーアイコン画像URL (オプション)
 * @return {CardService.CardHeader} 構築されたカードヘッダー
 */
function createCardHeader(title, subtitle, imgUrl) {
  let cardHeader = CardService.newCardHeader()
    .setTitle(title).setSubtitle(subtitle);
  if(imgUrl) {
    cardHeader.setImageUrl(imgUrl);
  }
  return cardHeader;
}

/**
 * 装飾付きテキストボタン（DecoratorText）を作成します。
 * 主にアクション実行やリンク設定に使用されるDecoratedTextを生成します。
 * @param {string} text - ボタンのテキスト
 * @param {string} [iconUrl] - 左側のアイコンURL (オプション)
 * @param {string} [label] - ボタンの下部に表示するラベル (オプション)
 * @return {CardService.DecoratedText} 装飾テキストウィジェット（アクションやリンクは未設定）
 */
function createDecoratedTextButton(text, iconUrl, label) {
  // ボタンテキストをグレーで表示
  let button = CardService.newDecoratedText()
    .setText(`<font color="#696969">${text}</font>`);
  if (iconUrl) {
    button.setIconUrl(iconUrl)
  }
  if(label) {
    button.setBottomLabel(label);
  }
  return button;
}

/**
 * アクション付きボタン（DecoratedText）を作成します。
 * @param {string} text - ボタンのテキスト
 * @param {string} functionName - クリック時に実行するGAS関数名
 * @param {string} [iconUrl] - アイコンURL (オプション)
 * @param {string} [label] - ラベルテキスト (オプション)
 * @return {CardService.DecoratedText} アクションが設定されたDecoratedTextウィジェット
 */
function createActionBtn(text, functionName, iconUrl, label) {
  return createDecoratedTextButton(text, iconUrl, label)
    .setOnClickAction(CardService.newAction()
    .setFunctionName(functionName));
}

/**
 * リンク付きボタン（DecoratedText）を作成します。
 * @param {string} text - ボタンのテキスト
 * @param {string} url - ボタンのリンク先URL
 * @param {string} [iconUrl] - アイコンURL (オプション)
 * @param {string} [label] - ラベルテキスト (オプション)
 * @return {CardService.DecoratedText} リンクが設定されたDecoratedTextウィジェット
 */
function createLinkBtn(text, url, iconUrl, label) {
  return createDecoratedTextButton(text, iconUrl, label)
    .setOpenLink(CardService.newOpenLink().setUrl(url));
}

/**
 * メッセージのみを表示するセクションを作成します。
 * @param {string} message - 表示するメッセージ
 * @return {CardService.CardSection} メッセージを含むカードセクション
 */
function createMessageSection(message) {
  return CardService.newCardSection()
    .addWidget(
      CardService.newTextParagraph()
        .setText(message)
    );
}

/**
 * メッセージのみを含むシンプルなカードを作成します。
 * @param {string} message - 表示するメッセージ
 * @return {CardService.Card} 構築されたカード
 */
function buildTextOnlyCard(message) {
  return CardService.newCardBuilder().addSection(createMessageSection(message)).build()
}

/**
 * エラーメッセージを表示し、トップ画面へのボタンを提示するカードを作成します。
 * @param {string} message - 表示するエラーまたは通知メッセージ
 * @return {CardService.Card} メッセージとトップメニューセクションを含むカード
 */
function showMessageAndTopMenu(message) {
  return CardService.newCardBuilder()
    .setHeader(
      createCardHeader(
        'セキュリティ診断結果',
        '診断結果は以下の通りです',
        ICON.LOGO)
      )
    .addSection(createMessageSection(message))
    .addSection(createTopMenuSection())
    .build();
}

/**
 * トップメニュー（トップ画面に戻るボタン）セクションを作成します。
 * @return {CardService.CardSection} トップ画面に戻るボタンを含むセクション
 */
function createTopMenuSection() {
  return CardService.newCardSection()
    .addWidget(
      createActionBtn(
        "トップ画面に戻る",
        "buildHomepage",
        ICON.BACK
      )
    );
}


// --- 診断実行と結果表示関数 ---

/**
 * 診断開始ボタンがクリックされたときに実行されるメイン処理関数。
 * 共有ドライブの一覧を取得し、制限数チェック後、診断を実行します。
 * @param {Object} e - イベントオブジェクト
 * @return {CardService.Card} 結果表示カード、またはエラー/制限超過メッセージカード
 */
function startDiagnose(e) {
  const drives = listSharedDrives();
  
  // 共有ドライブ数が100個を超えている場合は処理を中止
  if (100 < drives.length) {
    return showMessageAndTopMenu('あなたが所属する共有ドライブは ' + drives.length +' 個です。共有ドライブが100個以上存在する場合は実行できません。');
  }
  
  // 診断結果ファイル（スプレッドシート）を作成・書き込み
  const resultFile = createAndPopulateResultFile(drives);
  
  // 結果表示カードを構築
  return CardService.newCardBuilder()
    .setHeader(
      createCardHeader(
        'セキュリティ診断結果',
        '診断結果は以下の通りです',
        ICON.LOGO
      )
    )
    .addSection(createResultOutputSection(resultFile))
    .addSection(createTopMenuSection())
    .build();
}

/**
 * 診断結果のスプレッドシートへのリンクを含むセクションを作成します。
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} resultFile - 作成されたスプレッドシートオブジェクト
 * @return {CardService.CardSection} 構築された診断結果出力セクション
 */
function createResultOutputSection(resultFile) {
  const section = CardService.newCardSection();
  section.addWidget(createLinkBtn(
      resultFile.getName(),
      resultFile.getUrl(),
      ICON.SPREADSHEET,
      'ファイルはマイドライブ直下に出力'
  ));
  return section;
}

/**
 * 診断結果を格納するスプレッドシートを作成し、データを書き込みます。
 * @param {Array<Object>} drives - 診断対象の共有ドライブ情報（ID, 名前などを含む）の配列
 * @return {GoogleAppsScript.Spreadsheet.Spreadsheet} 作成されたスプレッドシートオブジェクト
 */
function createAndPopulateResultFile(drives) {
  // 1. スプレッドシートの作成
  let spreadsheet = SpreadsheetApp.create(createResultFileTitle());
  let sheet = spreadsheet.getSheets()[0];
  
  // 2. ヘッダー行の書き込み
  setResultSheetHeader(sheet);

  // 3. 各共有ドライブのメンバー情報を取得し、シートに書き込み
  writeDiagnosisResultsToSheet(sheet, drives);

  return spreadsheet;
}

/**
 * 診断結果シートのヘッダー行を設定します。
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet - 対象のシートオブジェクト
 */
function setResultSheetHeader(sheet) {
  const headers = ['ID', '共有ドライブ名', 'URL', '社外共有数', 'Gmailユーザー数', '社外ユーザー'];
  // 1行目にヘッダーを書き込み
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
}

/**
 * 診断結果をシートに1行ずつ書き込みます。
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet - 書き込み先のシートオブジェクト
 * @param {Array<Object>} drives - 診断対象の共有ドライブ情報配列
 */
function writeDiagnosisResultsToSheet(sheet, drives) {
  // 書き込み用の二次元配列を準備
  const values = [];
  
  for(let i = 0; i < drives.length; i++) {
    const drive = drives[i];
    
    // Drive APIを使用して、共有ドライブのパーミッションリスト（メンバー）を取得
    const members = listMembers(drive.id);
    
    let externalCount = 0;
    let gmailCount = 0;
    let externalUsers = [];
    
    // 取得したメンバーリストを分析
    for (const emailAddress of members) {
      if (isExternalUser(emailAddress)) {
        externalCount++;
        externalUsers.push(emailAddress);
      }
      if (emailAddress.endsWith('@gmail.com')) {
        gmailCount++;
      }
    }
    
    // 書き込むデータ行を作成
    values.push([
      drive.id,                                             // A列: ID
      drive.name,                                           // B列: 共有ドライブ名
      'https://drive.google.com/drive/folders/' + drive.id, // C列: URL
      externalCount,                                        // D列: 社外共有数
      gmailCount,                                           // E列: Gmailユーザー数
      arrayToString(externalUsers)                          // F列: 社外ユーザーリスト（カンマ区切り）
    ]);
  }
  
  // 2行目からまとめて書き込み
  if (values.length > 0) {
    sheet.getRange(2, 1, values.length, values[0].length).setValues(values);
  }
}

/**
 * 配列の要素をカンマとスペース区切りで結合した文字列に変換します。
 * @param {Array<string>} array - 文字列の配列
 * @return {string} 結合された文字列
 */
function arrayToString(array) {
  const separator = ', ';
  return array.join(separator);
}

/**
 * 実行結果を出力するGoogleスプレッドシートのタイトルを生成します。
 * 例: 'セキュリティ診断結果_2025-11-13 12:30:00'
 * @return {string} 実行結果出力ドキュメントのタイトル
 */
function createResultFileTitle() {
  return 'セキュリティ診断結果_' + formatDateTime(new Date());
}

/**
 * 日付オブジェクトを 'YYYY-MM-DD HH:MM:SS' 形式の文字列に変換します。
 * @param {Date} date - 日付オブジェクト
 * @return {string} 整形された日付と時刻の文字列
 */
function formatDateTime(date) {
  const year = date.getFullYear();
  // 月、日、時、分、秒を2桁にゼロパディング
  const month = ('0' + (date.getMonth() + 1)).slice(-2);
  const day = ('0' + date.getDate()).slice(-2);
  const hours = ('0' + date.getHours()).slice(-2);
  const minutes = ('0' + date.getMinutes()).slice(-2);
  const seconds = ('0' + date.getSeconds()).slice(-2);
  
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}


// --- ユーティリティ関数（ドメイン/ユーザーチェック） ---

/**
 * 指定されたメールアドレスがログインユーザーのドメイン外であるかを判定します。
 * @param {string} checkAddress - チェックするメールアドレス
 * @return {boolean} ドメイン外であれば true
 */
function isExternalUser(checkAddress) {
  const loginUer = Session.getActiveUser().getEmail();
  const domain = extractDomain(loginUer);
  // チェックアドレスがログインユーザーのドメインで終わっていない場合、社外と判断
  return !checkAddress.toLowerCase().endsWith(domain.toLowerCase());
}

/**
 * メールアドレスからドメイン名部分を抽出します。
 * @param {string} email - メールアドレス
 * @return {string} 抽出されたドメイン名
 * @throws {Error} 引数が文字列でない、または有効なメールアドレス形式でない場合
 */
function extractDomain(email) {
    if (typeof email !== 'string') {
        throw new Error('A string type argument is expected');
    }
    const atIndex = email.lastIndexOf('@');
    if (atIndex === -1) {
        throw new Error('The provided email is not valid');
    }
    return email.slice(atIndex + 1);
}


// --- Drive APIラッパー関数 ---

/**
 * 指定された共有ドライブIDのメンバー（パーミッション）一覧を取得します。
 * Drive API (v2) を使用し、ページネーションを考慮して全てのメンバーメールアドレスを返します。
 * @param {string} shareDriveId - 対象の共有ドライブID
 * @return {Array<string>} 共有ドライブのメンバーのメールアドレスの配列
 */
function listMembers(shareDriveId) {
  let pageToken = null;
  let members = [];
  do {
    // Drive.Permissions.listはDrive API v2の形式を使用（現在は推奨されていませんが、互換性のために維持）
    let permissions = Drive.Permissions.list(shareDriveId, 
      { 
        maxResults: 100, 
        pageToken: pageToken,  
        supportsAllDrives: true, // 共有ドライブをサポート
        useDomainAdminAccess: false // ドメイン管理者アクセスは使用しない
      }
    );
    
    // items配列からメールアドレスを抽出
    const items = permissions.items;
    for (let i = 0; i < items.length; i++) {
      // emailAddressがnullでない項目のみを対象とする（グループやドメイン共有の場合も考慮）
      if (items[i].emailAddress) {
        members.push(items[i].emailAddress);
      }
    }
    
    pageToken = permissions.nextPageToken; // 次のページのトークンを取得
  } while (pageToken); // トークンがある限りループ
  
  return members;
}

/**
 * ユーザーがメンバーとして所属する共有ドライブの一覧を取得します。
 * Drive API (v3) の Drive.Drives.list を使用し、ページネーションを考慮します。
 * @return {Array<Object>} 共有ドライブのIDと名前を含むオブジェクトの配列
 */
function listSharedDrives() {
  let pageToken = null;
  let drives = [];
  do {
    // Drive.Drives.listはDrive API v3の形式を使用
    const result = Drive.Drives.list({
      pageSize: 100, // 1ページあたりの最大結果数
      pageToken: pageToken
      // 'useDomainAdminAccess: false'はデフォルトで適用されるため、ここでは不要
    });
    
    // items配列（v3ではfilesだが、Drives.listではitemsに結果が入る）からIDと名前を抽出
    if (result.items) {
      for (let i = 0; i < result.items.length; i++) {
        drives.push({
          id: result.items[i].id,
          name: result.items[i].name
          // permissions情報は診断には不要なため除外 (元のコードからリファクタリング)
        });
      }
    }
    
    pageToken = result.nextPageToken; // 次のページのトークンを取得
  } while (pageToken); // トークンがある限りループ
  
  return drives;
}