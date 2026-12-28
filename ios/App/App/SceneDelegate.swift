import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = SafeAreaViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

/// Aparta la página de la hora, de la isla dinámica y de los lados en horizontal,
/// con el crema de la aplicación detrás. Por abajo llega hasta el borde, como una
/// app nativa: el hueco de la barra de inicio lo deja la página con
/// `env(safe-area-inset-bottom)`.
///
/// En Android ese hueco lo deja Capacitor cuando la página no pide
/// `viewport-fit=cover` (ver `layout.tsx`); en iOS no lo hace, y las pantallas sin
/// `AppShell` quedaban debajo de la hora y la batería. Capacitor obliga a que su
/// vista sea la web entera, así que se mete dentro de esta.
class SafeAreaViewController: UIViewController {
    private let bridge = CAPBridgeViewController()

    override func viewDidLoad() {
        super.viewDidLoad()
        // El crema de `capacitor.config.ts`, también en modo oscuro.
        view.backgroundColor = UIColor(red: 0xF5 / 255, green: 0xF4 / 255, blue: 0xEE / 255, alpha: 1)

        addChild(bridge)
        bridge.view.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(bridge.view)
        let safeArea = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            bridge.view.topAnchor.constraint(equalTo: safeArea.topAnchor),
            bridge.view.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            bridge.view.leadingAnchor.constraint(equalTo: safeArea.leadingAnchor),
            bridge.view.trailingAnchor.constraint(equalTo: safeArea.trailingAnchor)
        ])
        bridge.didMove(toParent: self)
    }

    // El color de la hora y la batería lo decide Capacitor (`SystemBars`).
    override var childForStatusBarStyle: UIViewController? { bridge }
    override var childForStatusBarHidden: UIViewController? { bridge }
    override var childForHomeIndicatorAutoHidden: UIViewController? { bridge }
}
