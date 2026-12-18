import UIKit
import Vision
import CoreImage

enum SubjectLifter {
    /// Cuts the clothing out of its background. Falls back to the (resized) original on any failure,
    /// e.g. on the Simulator, where Vision's foreground mask isn't available.
    static func lift(_ image: UIImage) async -> UIImage {
        let upright = normalized(image, maxSide: 1024)
        return await Task.detached(priority: .userInitiated) { cutOut(upright) ?? upright }.value
    }

    private static func cutOut(_ image: UIImage) -> UIImage? {
        guard let cg = image.cgImage else { return nil }
        let request = VNGenerateForegroundInstanceMaskRequest()
        let handler = VNImageRequestHandler(cgImage: cg)
        guard (try? handler.perform([request])) != nil,
              let result = request.results?.first,
              let buffer = try? result.generateMaskedImage(ofInstances: result.allInstances, from: handler,
                                                           croppedToInstancesExtent: true)
        else { return nil }
        let ci = CIImage(cvPixelBuffer: buffer)
        guard let out = CIContext().createCGImage(ci, from: ci.extent) else { return nil }
        return UIImage(cgImage: out)
    }

    /// Redraws upright (camera photos carry rotation metadata Vision would ignore) and shrinks to save storage.
    private static func normalized(_ image: UIImage, maxSide: CGFloat) -> UIImage {
        let scale = min(1, maxSide / max(image.size.width, image.size.height))
        let size = CGSize(width: image.size.width * scale, height: image.size.height * scale)
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        return UIGraphicsImageRenderer(size: size, format: format).image { _ in
            image.draw(in: CGRect(origin: .zero, size: size))
        }
    }
}
