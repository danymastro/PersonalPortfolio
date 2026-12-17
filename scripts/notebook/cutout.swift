// Scontorna i soggetti in primo piano con Vision (macOS 14+).
// uso: swift cutout.swift in.jpg out.png
import Foundation
import Vision
import CoreImage
let a = CommandLine.arguments
let img = CIImage(contentsOf: URL(fileURLWithPath: a[1]), options: [.applyOrientationProperty: true])!
let h = VNImageRequestHandler(ciImage: img)
let r = VNGenerateForegroundInstanceMaskRequest()
try h.perform([r])
guard let o = r.results?.first else { print("no subject", a[1]); exit(1) }
let pb = try o.generateMaskedImage(ofInstances: o.allInstances, from: h, croppedToInstancesExtent: true)
let ci = CIImage(cvPixelBuffer: pb)
try CIContext().writePNGRepresentation(of: ci, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print(a[2], ci.extent.size, "instances", o.allInstances.count)
