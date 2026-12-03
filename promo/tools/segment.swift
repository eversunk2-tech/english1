// 사람 영역 마스크 만들기 (macOS Vision, 기기 안에서만 처리)
// 사용: segment <입력 폴더(png)> <출력 폴더>
import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
let inDir = URL(fileURLWithPath: args[1])
let outDir = URL(fileURLWithPath: args[2])
try? FileManager.default.createDirectory(at: outDir, withIntermediateDirectories: true)
let ctx = CIContext()
let files = (try FileManager.default.contentsOfDirectory(atPath: inDir.path)).filter { $0.hasSuffix(".png") }.sorted()
var done = 0
for name in files {
    autoreleasepool {
        let url = inDir.appendingPathComponent(name)
        guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
              let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { return }
        let req = VNGeneratePersonSegmentationRequest()
        req.qualityLevel = .accurate
        req.outputPixelFormat = kCVPixelFormatType_OneComponent8
        let handler = VNImageRequestHandler(cgImage: cg, options: [:])
        do { try handler.perform([req]) } catch { print("fail", name, error); return }
        guard let buf = req.results?.first?.pixelBuffer else { print("noresult", name); return }
        var mask = CIImage(cvPixelBuffer: buf)
        let sx = CGFloat(cg.width) / mask.extent.width
        let sy = CGFloat(cg.height) / mask.extent.height
        mask = mask.transformed(by: CGAffineTransform(scaleX: sx, y: sy))
        guard let out = ctx.createCGImage(mask, from: CGRect(x: 0, y: 0, width: cg.width, height: cg.height),
                                          format: .L8, colorSpace: CGColorSpaceCreateDeviceGray()) else { return }
        let dst = outDir.appendingPathComponent(name)
        guard let d = CGImageDestinationCreateWithURL(dst as CFURL, UTType.png.identifier as CFString, 1, nil) else { return }
        CGImageDestinationAddImage(d, out, nil)
        CGImageDestinationFinalize(d)
        done += 1
    }
}
print("done", done, "of", files.count)
