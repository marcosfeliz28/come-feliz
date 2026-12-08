package expo.modules.securescreen

import android.view.WindowManager
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * L3-41: hides the window's content from Android's recent-apps view (and from screenshots and screen recordings) while a
 * screen with progress photos is open. Only FLAG_SECURE on the current activity's window: no permission, no listener.
 * The two functions are the same as expo-screen-capture's (57.0.4) preventScreenCapture / allowScreenCapture.
 */
class SecureScreenModule : Module() {
  private val currentActivity
    get() = appContext.currentActivity ?: throw Exceptions.MissingActivity()

  override fun definition() = ModuleDefinition {
    Name("SecureScreen")

    AsyncFunction<Unit>("enable") {
      currentActivity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }.runOnQueue(Queues.MAIN)

    AsyncFunction<Unit>("disable") {
      currentActivity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
    }.runOnQueue(Queues.MAIN)
  }
}
