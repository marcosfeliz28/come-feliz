package expo.modules.externalviewer

import android.content.Intent
import android.net.Uri
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * QA 52 item 10 (Android 10): opens a content:// file in another app's viewer with a plain startActivity, never
 * startActivityForResult. expo-intent-launcher's startActivity keeps ONE pending result slot until onActivityResult
 * arrives; when that result never reaches it (the immediate RESULT_CANCELED of a new-task launch can arrive before the
 * slot is stored, or not at all), every later launch failed with E_ACTIVITY_ALREADY_STARTED until the app was killed.
 * Nothing is waited for here, so there is no slot to get stuck. The read grant goes with the intent
 * (FLAG_GRANT_READ_URI_PERMISSION); no permission, no listener. A missing viewer rejects with ActivityNotFoundException.
 */
class ExternalViewerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ExternalViewer")

    AsyncFunction("viewAsync") { uri: String, mimeType: String ->
      val context = appContext.currentActivity ?: appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val intent = Intent(Intent.ACTION_VIEW).apply {
        setDataAndType(Uri.parse(uri), mimeType)
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
      context.startActivity(intent)
    }.runOnQueue(Queues.MAIN)
  }
}
