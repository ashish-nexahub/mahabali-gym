package com.mahabaligym.app.data.local

import android.content.Context
import com.google.gson.Gson
import com.mahabaligym.app.BuildConfig
import com.mahabaligym.app.data.model.AuthSession

class SessionStore(context: Context) {
    private val prefs = context.getSharedPreferences("mahabali_gym_prefs", Context.MODE_PRIVATE)
    private val gson = Gson()

    fun getSession(): AuthSession? {
        val raw = prefs.getString(KEY_SESSION, null) ?: return null
        return runCatching { gson.fromJson(raw, AuthSession::class.java) }.getOrNull()
    }

    fun saveSession(session: AuthSession?) {
        if (session == null) {
            prefs.edit().remove(KEY_SESSION).apply()
        } else {
            prefs.edit().putString(KEY_SESSION, gson.toJson(session)).apply()
        }
    }

    fun getActorHeader(): String {
        val session = getSession() ?: return "PUBLIC-GUEST"
        return if (session.userId.isNotBlank()) "${session.userId} (${session.name})" else "SYSTEM"
    }

    fun getBaseUrl(): String {
        val saved = prefs.getString(KEY_BASE_URL, BuildConfig.DEFAULT_BASE_URL)
            ?.trim()
            .orEmpty()
        if (saved.isBlank()) return BuildConfig.DEFAULT_BASE_URL
        return normalizeBaseUrl(saved)
    }

    fun saveBaseUrl(url: String) {
        val normalized = normalizeBaseUrl(url)
        prefs.edit().putString(KEY_BASE_URL, normalized).apply()
    }

    private fun normalizeBaseUrl(raw: String): String {
        var trimmed = raw.trim()
        if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
            trimmed = "http://$trimmed"
        }
        if (trimmed.startsWith("http://") && trimmed.contains(":44374")) {
            trimmed = trimmed.replace(":44374", ":4000")
        }
        return if (trimmed.endsWith("/")) trimmed else "$trimmed/"
    }

    fun isDarkTheme(): Boolean = prefs.getBoolean(KEY_DARK_THEME, false)

    fun saveDarkTheme(isDark: Boolean) {
        prefs.edit().putBoolean(KEY_DARK_THEME, isDark).apply()
    }

    companion object {
        private const val KEY_SESSION = "auth_session"
        private const val KEY_BASE_URL = "server_base_url"
        private const val KEY_DARK_THEME = "dark_theme"
    }
}
