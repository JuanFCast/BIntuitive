package com.aumcrsp.bintuitive;

import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /**
     * Pregunta a la página qué hacer con el gesto Atrás (src/lib/backGesture.ts).
     * Contesta "true" si lo ha usado; con cualquier otra cosa (no hay adónde
     * volver, o la página aún no ha cargado) la app pasa a segundo plano.
     */
    private static final String ASK_PAGE = "window.bintuitiveBack ? window.bintuitiveBack() : false";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    if (bridge == null) {
                        moveTaskToBack(true);
                        return;
                    }
                    bridge
                        .getWebView()
                        .evaluateJavascript(ASK_PAGE, (handled) -> {
                            if (!"true".equals(handled)) moveTaskToBack(true);
                        });
                }
            }
        );
    }
}
