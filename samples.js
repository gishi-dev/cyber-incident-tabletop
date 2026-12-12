export const roles = [
  '社長', '業務責任者', '総務責任者', '総務', '受注担当', '受注担当', '請求担当', '請求担当',
  '営業', '営業', '出荷担当', '出荷担当', '総務', '業務担当', '業務担当'
].map((role, i) => 'E' + String(i + 1).padStart(2, '0') + ' ' + role);

export const fields = {
  firstContact: ['最初の連絡先', 'role'],
  lead: ['初動責任者', 'role'],
  leadBackup: ['初動責任者の代理', 'role'],
  stopScope: ['止めてよい範囲', 'text'],
  isolationDecider: ['切り離しの判断者', 'role'],
  noSelfOperation: ['自己判断で行わない操作', 'text'],
  rebootDecider: ['再起動の判断者', 'role'],
  contactOrder: ['連絡順', 'text'],
  regularContact: ['保守会社の通常窓口', 'contact'],
  afterHoursContact: ['時間外窓口', 'contact'],
  alternateConsult: ['代替の相談先', 'contact'],
  alternateChannel: ['メールに代わる連絡手段', 'text'],
  paperLocation: ['紙の連絡表の保管場所', 'text'],
  recorder: ['記録係', 'role'],
  recorderBackup: ['記録係の代理', 'role'],
  recordColumns: ['記録する項目', 'text'],
  firstReportWriter: ['第一報の起案者', 'role'],
  firstReportApprover: ['第一報の承認者', 'role'],
  consultOwner: ['外部への相談の担当', 'role'],
  restartConditions: ['再開の承認条件', 'text'],
  restartApprover: ['再開の承認者', 'role']
};

export const initial = {
  firstContact: roles[0],
  regularContact: '記入済み'
};

export const revised = {
  ...initial,
  lead: roles[1],
  leadBackup: roles[2],
  stopScope: '異常を見た端末の利用を中断し、対象を初動責任者に伝える。',
  isolationDecider: roles[1],
  noSelfOperation: '再起動・初期化・削除・再接続を自己判断で行わない。',
  rebootDecider: roles[1],
  contactOrder: '社長が不在なら初動責任者へ。保守会社の窓口は受付時間に応じて確認する。',
  alternateChannel: '各担当に口頭で伝え、外部窓口は紙の連絡表で確認する。',
  paperLocation: '総務の施錠棚にある初動ファイル',
  recorder: roles[3],
  recorderBackup: roles[12],
  recordColumns: '発見時刻と発生時刻を別に書く。発生時刻が分からなければ未確認と記す。対象、見た事実、判断と理由、実施者、連絡相手と返答、未確認事項、次に確認する人と時刻を残す。',
  firstReportWriter: roles[8],
  firstReportApprover: roles[1],
  consultOwner: roles[2],
  restartConditions: '保守会社と確認した対象・条件を記録し、業務責任者と承認者が再開範囲を確認する。',
  restartApprover: roles[0]
};

export const cards = [
  ['08:40', '社長が不在の朝', '受注システムAが開かず、共有フォルダーのファイル名も変わっています。社長は電話に出ません。', '社長につながらないとき、誰に引き継ぎますか。', ['firstContact', 'lead', 'leadBackup']],
  ['08:45', '別の端末にも異常', '別の端末でも同じ異常を見つけました。受注担当が端末を切り離すべきか尋ねています。', 'どの範囲を止め、切り離しを誰が判断しますか。', ['stopScope', 'isolationDecider', 'noSelfOperation']],
  ['08:55', '時間外に連絡する', '保守会社Bの通常窓口は営業時間外です。社内メールも開きません。', '時間外の窓口と、つながらないときの相談先はどこですか。', ['contactOrder', 'regularContact', 'afterHoursContact', 'alternateConsult', 'alternateChannel', 'paperLocation']],
  ['09:10', '発見からの経過を伝える', '保守会社Bにつながり、受注画面が開かなくなったことに気づいた時刻と、その後の経過を聞かれました。', '誰が何を記録し、記録係が不在なら誰が引き継ぎますか。', ['recorder', 'recorderBackup', 'recordColumns']],
  ['09:25', '出荷の問い合わせ', '取引先Aから今日出荷できるか問い合わせがありました。出荷への影響範囲は確認中です。', '取引先Aへの第一報を誰が起案し、誰が承認しますか。', ['firstReportWriter', 'firstReportApprover']],
  ['09:40', '外部への相談', '保守会社Bから攻撃の疑いを伝えられました。社内で外部への相談を検討します。', '誰が警察の相談窓口などへの相談を担当しますか。', ['consultOwner']],
  ['10:05', '記録を残している間の提案', '記録を保全している間に、現場から端末を再起動してはどうかと提案がありました。', '再起動の可否を誰が判断しますか。', ['noSelfOperation', 'rebootDecider']],
  ['10:30', '再開の相談', '一部の端末で受注画面が開きました。部門から業務を再開できるか相談がありました。', 'どんな条件を確かめ、誰が再開を承認しますか。', ['restartConditions', 'restartApprover']]
].map(([time, title, situation, prompt, requires], i) => ({
  id: 'C' + String(i + 1).padStart(2, '0'), time, title, situation, prompt, requires
}));

export const versions = {
  A: 'A 初版',
  B: 'B 修正版',
  T1: 'T1 時間外窓口の記載',
  T2: 'T2 記録係の兼務',
  T3: 'T3 再起動の判断',
  T4: 'T4 時間外窓口の確認',
  T5: 'T5 取引先への第一報'
};

export const questions = [
  {
    label: '受付時間と代わりの連絡先',
    text: '平日・夜間・休日の最初の連絡先と受付時間、つながらないときの相談先を教えてください。',
    answer: '平日は通常窓口、夜間と休日は時間外窓口です。不通時の代替の相談先は契約担当に確認中です。'
  },
  {
    label: '契約の範囲と追加対応',
    text: '契約に含まれる初動の助言・調査・復旧の範囲と、追加対応を承認する人を教えてください。',
    answer: '通常の契約には初動の助言を含みます。調査・復旧の範囲は契約担当が確認し、追加対応は社長の承認を求めます。'
  },
  {
    label: '切り離しと記録の保全',
    text: '端末の切り離しと記録の保全は、社内と保守会社Bのどちらが判断し、誰が実施するか教えてください。',
    answer: '切り離しは社内の初動責任者が判断し、現場に指示します。記録の保全は保守会社Bと社内の記録係が分担します。'
  },
  {
    label: '第一報と再開前の確認',
    text: '第一報で渡す内容、次の連絡時刻、再開前の確認を誰と決めるか教えてください。',
    answer: '第一報に発見時刻と見た事実を添えます。次回の連絡時刻と再開前の確認は通常窓口と業務責任者で決めます。'
  }
];

export const scope = '机上訓練の記録で、実際の連絡の到達・機器の操作・技術的な調査・復旧を確かめた結果ではない。同じカードを読み直した結果で、初めて見る状況での判断は確かめていない。';
export const replay = '事前に用意したAIの出力例（担当の重複・連絡漏れの指摘の下書き）を再生しています。その場でAIを呼んでいません。入力を変えたカードは再整理待ちになり、AIは再処理しません。';
