// Upstage 프록시 (Google Apps Script)
// 브라우저에서 api.upstage.ai로 바로 연결이 막힐 때만 씁니다.
// 배포: script.google.com > 새 프로젝트 > 이 코드 붙여넣기 > 배포 > 새 배포 > 웹 앱
//       실행: 나, 액세스: 모든 사용자 > 배포 후 나오는 /exec 주소를 페이지의 "프록시 주소"에 넣기
// API 키는 여기에 적지 않습니다. 페이지가 요청마다 보냅니다.
function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var res;
    if (body.parse) {
      // PDF 읽기: Upstage Document Parse
      var blob = Utilities.newBlob(Utilities.base64Decode(body.parse.b64), "application/pdf", body.parse.name || "document.pdf");
      res = UrlFetchApp.fetch("https://api.upstage.ai/v1/document-digitization", {
        method: "post",
        headers: { Authorization: "Bearer " + body.key },
        payload: { document: blob, model: "document-parse", ocr: "auto", output_formats: '["text"]' },
        muteHttpExceptions: true
      });
    } else {
      // 질문 생성·평가: Solar chat
      res = UrlFetchApp.fetch("https://api.upstage.ai/v1/chat/completions", {
        method: "post",
        contentType: "application/json",
        headers: { Authorization: "Bearer " + body.key },
        payload: JSON.stringify(body.payload),
        muteHttpExceptions: true
      });
    }
    return ContentService.createTextOutput(res.getContentText()).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: { message: String(err) } })).setMimeType(ContentService.MimeType.JSON);
  }
}
