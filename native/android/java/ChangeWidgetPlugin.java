package ch.kompass.lifecoach;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Brücke App → Widget. Auf Android kommen Assistant/Widget-Aktionen als change://-Link (appUrlOpen), darum ist pending leer. */
@CapacitorPlugin(name = "ChangeWidget")
public class ChangeWidgetPlugin extends Plugin {
    @PluginMethod
    public void update(PluginCall call) {
        String json = call.getString("json", "{}");
        getContext().getSharedPreferences(ChangeWidgetProvider.PREFS, android.content.Context.MODE_PRIVATE)
            .edit().putString("json", json).apply();
        ChangeWidgetProvider.refresh(getContext());
        call.resolve();
    }

    @PluginMethod
    public void pending(PluginCall call) {
        call.resolve(new JSObject());
    }
}
