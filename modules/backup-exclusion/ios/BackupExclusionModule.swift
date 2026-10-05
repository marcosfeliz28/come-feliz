import ExpoModulesCore

/**
 * Apple's rule 5.1.3 does not let an app keep personal health information in iCloud (owner's decision,
 * 5 October 2026: whatever Apple may not accept goes). A file or folder marked here, and everything inside
 * a marked folder, is left out of iCloud and computer backups. Come Feliz's own backup file stays.
 */
public class BackupExclusionModule: Module {
  public func definition() -> ModuleDefinition {
    Name("BackupExclusion")

    /// Marks a path (a plain path or a file:// URI) as not to be backed up. False if it does not exist or fails.
    Function("excludeFromBackup") { (path: String) -> Bool in
      guard var url = Self.fileURL(path) else { return false }
      var values = URLResourceValues()
      values.isExcludedFromBackup = true
      do {
        try url.setResourceValues(values)
        return true
      } catch {
        return false
      }
    }

    /// Whether a path is marked; nil if it cannot be read (for the diagnostics screen and checks).
    Function("isExcludedFromBackup") { (path: String) -> Bool? in
      guard let url = Self.fileURL(path) else { return nil }
      return try? url.resourceValues(forKeys: [.isExcludedFromBackupKey]).isExcludedFromBackup
    }
  }

  private static func fileURL(_ path: String) -> URL? {
    if path.hasPrefix("file://") {
      return URL(string: path)
    }
    return path.isEmpty ? nil : URL(fileURLWithPath: path)
  }
}
