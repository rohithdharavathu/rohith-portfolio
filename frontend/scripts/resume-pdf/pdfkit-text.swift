// A second reader for the résumé PDF: Apple's PDFKit, the engine behind Preview and Safari,
// through the Swift interpreter macOS ships. It prints the page count, the title, the author and
// the text as JSON. ./build.mjs and tests/unit/recruiter-resume-pdf.test.ts compare its text with
// scripts/pdf-text.mjs, so the PDF reads the same, in the same order, in two readers.
// Run: /usr/bin/swift scripts/resume-pdf/pdfkit-text.swift public/assets/resume.pdf
import Foundation
import PDFKit

guard CommandLine.arguments.count == 2,
  let document = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1]))
else {
  FileHandle.standardError.write("usage: pdfkit-text.swift <a readable PDF>\n".data(using: .utf8)!)
  exit(1)
}
let attributes = document.documentAttributes ?? [:]
var text = ""
for index in 0..<document.pageCount {
  text += (document.page(at: index)?.string ?? "") + "\n"
}
let result: [String: Any] = [
  "pages": document.pageCount,
  "title": attributes[PDFDocumentAttribute.titleAttribute] as? String ?? "",
  "author": attributes[PDFDocumentAttribute.authorAttribute] as? String ?? "",
  "text": text,
]
let json = try JSONSerialization.data(withJSONObject: result, options: [.sortedKeys])
FileHandle.standardOutput.write(json)
FileHandle.standardOutput.write("\n".data(using: .utf8)!)
