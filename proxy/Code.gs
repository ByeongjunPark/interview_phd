// PhD 인터뷰 연습 DB + Upstage 중계 (Google Apps Script)
// 1) 구글 시트 「PhD 인터뷰 연습 DB」를 열고 확장 프로그램 > Apps Script
// 2) 이 코드를 통째로 붙여넣고, 아래 TOKEN을 나만 아는 문장으로 바꾸기
// 3) 배포 > 새 배포 > 유형: 웹 앱 > 실행: 나 / 액세스: 모든 사용자 > 배포 > 권한 허용
// 4) 나온 /exec 주소와 TOKEN을 페이지 "구글 시트 DB" 칸에 넣기
// API 키는 여기에 적지 않습니다. 페이지가 요청마다 보냅니다.

var TOKEN = "여기를-나만-아는-비밀번호로-바꾸세요";

var TABS = {
  rec: ["저장 시각", "면접 시각", "학교", "번호", "구분", "교수", "질문", "질문 요지", "내 답", "답변 초", "한 줄 평", "내용", "자료 일치", "구조", "영어", "전달", "고칠 점", "자료와 맞춰 볼 점", "영어 표현", "말버릇", "발음 의심", "다듬은 답변", "영상 파일", "영상 위치(초)"],
  sum: ["저장 시각", "면접 시각", "학교", "종합", "인상", "연구 핏", "자료 일관성", "시간 관리", "반복 패턴", "다음에 고칠 3가지", "역질문 후보", "영상 파일"],
  notes: ["종류", "항목", "횟수", "고칠 방법·더 나은 표현", "예시", "마지막"],
  docs: ["학교", "종류", "파일", "쪽수", "글자 수", "저장 시각"]
};
var NAMES = { rec: "면접기록", sum: "총평", notes: "교정노트", docs: "내자료", store: "_store" };

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function sheet(k) {
  var ss = SpreadsheetApp.getActive(), name = NAMES[k], sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (TABS[k]) { sh.appendRow(TABS[k]); sh.setFrozenRows(1); sh.getRange(1, 1, 1, TABS[k].length).setFontWeight("bold"); }
    if (k === "store") sh.hideSheet();
  }
  return sh;
}

// 큰 JSON을 4만 자씩 나눠 _store 탭에 저장
function putJSON(key, obj) {
  var sh = sheet("store"), s = JSON.stringify(obj), parts = [];
  for (var i = 0; i < s.length; i += 40000) parts.push(s.slice(i, i + 40000));
  if (!parts.length) parts.push("");
  var data = sh.getDataRange().getValues(), row = -1;
  for (var r = 0; r < data.length; r++) if (data[r][0] === key) { row = r + 1; break; }
  if (row < 0) row = sh.getLastRow() + 1;
  var width = Math.max(sh.getLastColumn(), parts.length + 1);
  sh.getRange(row, 1, 1, width).clearContent();
  sh.getRange(row, 1, 1, parts.length + 1).setValues([[key].concat(parts)]);
}
function getJSON(key, dflt) {
  var sh = sheet("store"), data = sh.getDataRange().getValues();
  for (var r = 0; r < data.length; r++) if (data[r][0] === key) {
    var s = data[r].slice(1).join("");
    try { return s ? JSON.parse(s) : dflt; } catch (e) { return dflt; }
  }
  return dflt;
}

function txt(a, f) { return (a || []).map(f).join("\n"); }
function cut(s) { s = String(s == null ? "" : s); return s.length > 45000 ? s.slice(0, 45000) : s; }

function saveRecord(rec) {
  var now = new Date(), at = new Date(rec.at), r = sheet("rec");
  var rows = (rec.items || []).map(function (it, i) {
    var fb = it.fb || { one_line: it.one_line, scores: it.scores, model_answer: it.model }, sc = fb.scores || {};
    return [now, at, rec.school, i + 1, it.extra ? "추가" : "공통", it.by || "", it.q || "", it.ko || "", cut(it.answer), it.secs || 0, fb.one_line || "",
      sc.content || "", sc.doc_fit || "", sc.structure || "", sc.english || "", sc.delivery || "",
      txt(fb.fixes, function (x) { return "- " + x; }), fb.doc_check || "",
      txt(fb.english_fixes, function (x) { return x.said + " → " + x.better; }),
      txt(fb.habits, function (x) { return x.pattern + (x.fix ? " → " + x.fix : ""); }),
      txt(fb.pron_suspects, function (x) { return x.heard + " → " + x.likely; }),
      fb.model_answer || "", rec.video || "", it.at || 0];
  });
  if (rows.length) r.getRange(r.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  var o = rec.overall || {};
  sheet("sum").appendRow([now, at, rec.school, o.overall || "", o.verdict || "", o.fit || "", o.consistency || "", o.time || "",
    txt(o.patterns, function (x) { return "- " + x; }), txt(o.top3, function (x) { return "- " + x; }), txt(o.questions_to_ask, function (x) { return "- " + x; }), rec.video || ""]);
  var hist = getJSON("history", []).filter(function (h) { return h.at !== rec.at; });
  hist.unshift(rec);
  putJSON("history", hist.slice(0, 200));
}

function saveNotes(n) {
  putJSON("notes", n);
  var sh = sheet("notes");
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent();
  var rows = [];
  Object.keys(n.habits || {}).forEach(function (k) { var h = n.habits[k]; var e0 = (h.examples || [])[0] || ""; if (typeof e0 !== "string") e0 = (e0.ex || "") + (e0.fix ? " → " + e0.fix : ""); rows.push(["말버릇", h.pattern, h.count, h.fix || "", e0, h.last || ""]); });
  Object.keys(n.words || {}).forEach(function (k) { var w = n.words[k]; rows.push(["단어·표현", w.said, w.count, w.better, "", w.last || ""]); });
  Object.keys(n.pron || {}).forEach(function (k) { var p = n.pron[k]; rows.push(["발음", p.likely, p.count, p.tip || "", (p.heard || []).join(", "), p.last || ""]); });
  if (rows.length) sh.getRange(2, 1, rows.length, 6).setValues(rows);
}

function saveDocs(d) {
  putJSON("docs", d);
  var sh = sheet("docs"), now = new Date();
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent();
  var rows = [];
  ["FSU", "IUB", "PSU"].forEach(function (s) {
    var x = d[s] || {};
    (x.sopInfo || []).forEach(function (f) { rows.push([s, "SoP", f.name, f.pages, f.chars, now]); });
    (x.wsInfo || []).forEach(function (f) { rows.push([s, "라이팅 샘플", f.name, f.pages, f.chars, now]); });
  });
  (d.CVinfo || []).forEach(function (f) { rows.push(["공통", "CV", f.name, f.pages, f.chars, now]); });
  if (rows.length) sh.getRange(2, 1, rows.length, 6).setValues(rows);
}

function upstage(body) {
  var res;
  if (body.parse) {
    var blob = Utilities.newBlob(Utilities.base64Decode(body.parse.b64), "application/pdf", body.parse.name || "document.pdf");
    res = UrlFetchApp.fetch("https://api.upstage.ai/v1/document-digitization", {
      method: "post", headers: { Authorization: "Bearer " + body.key },
      payload: { document: blob, model: "document-parse", ocr: "auto", output_formats: '["text"]' }, muteHttpExceptions: true
    });
  } else {
    res = UrlFetchApp.fetch("https://api.upstage.ai/v1/chat/completions", {
      method: "post", contentType: "application/json", headers: { Authorization: "Bearer " + body.key },
      payload: JSON.stringify(body.payload), muteHttpExceptions: true
    });
  }
  return ContentService.createTextOutput(res.getContentText()).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.payload || body.parse) return upstage(body);
    if (TOKEN.indexOf("바꾸세요") >= 0) return out({ error: { message: "Apps Script의 TOKEN을 먼저 바꿔 주세요." } });
    if (body.token !== TOKEN) return out({ error: { message: "DB 비밀번호가 맞지 않아요." } });
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      if (body.action === "ping") return out({ ok: true });
      if (body.action === "load") return out({ ok: true, history: getJSON("history", []), notes: getJSON("notes", null), docs: getJSON("docs", null) });
      if (body.action === "saveRecord") { saveRecord(body.record); if (body.notes) saveNotes(body.notes); return out({ ok: true }); }
      if (body.action === "saveNotes") { saveNotes(body.notes); return out({ ok: true }); }
      if (body.action === "saveDocs") { saveDocs(body.docs); return out({ ok: true }); }
      return out({ error: { message: "unknown action" } });
    } finally { lock.releaseLock(); }
  } catch (err) {
    return out({ error: { message: String(err) } });
  }
}
