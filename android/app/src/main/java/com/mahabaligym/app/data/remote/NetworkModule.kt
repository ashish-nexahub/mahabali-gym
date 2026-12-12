package com.mahabaligym.app.data.remote

import com.mahabaligym.app.data.local.SessionStore
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object NetworkModule {
    @Volatile
    private var cachedBaseUrl: String? = null

    @Volatile
    private var cachedApi: MahabaliApiService? = null

    fun getApi(sessionStore: SessionStore): MahabaliApiService {
        val baseUrl = sessionStore.getBaseUrl()
        val existing = cachedApi
        if (existing != null && cachedBaseUrl == baseUrl) {
            return existing
        }

        val logging = HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BASIC
        }

        val client = OkHttpClient.Builder()
            .connectTimeout(15, TimeUnit.SECONDS)
            .readTimeout(20, TimeUnit.SECONDS)
            .writeTimeout(20, TimeUnit.SECONDS)
            .addInterceptor { chain ->
                val original = chain.request()
                val session = sessionStore.getSession()
                val reqBuilder = original.newBuilder()
                    .header("Content-Type", "application/json")
                    .header("X-Actor", sessionStore.getActorHeader())

                val host = original.url.host
                if (original.url.scheme == "http" && isLocalDevHost(host)) {
                    val portSuffix = if (original.url.port != 80) ":${original.url.port}" else ""
                    reqBuilder.header("Host", "localhost$portSuffix")
                }

                val token = session?.token
                if (!token.isNullOrBlank()) {
                    reqBuilder.header("Authorization", "Bearer $token")
                }

                val response = chain.proceed(reqBuilder.build())
                if (response.code == 401 && !original.url.encodedPath.contains("/auth/login")) {
                    sessionStore.saveSession(null)
                }
                response
            }
            .addInterceptor(logging)
            .build()

        val retrofit = Retrofit.Builder()
            .baseUrl(baseUrl)
            .client(client)
            .addConverterFactory(GsonConverterFactory.create())
            .build()

        return retrofit.create(MahabaliApiService::class.java).also {
            cachedBaseUrl = baseUrl
            cachedApi = it
        }
    }

    fun resetClient() {
        cachedBaseUrl = null
        cachedApi = null
    }

    private fun isLocalDevHost(host: String): Boolean {
        return host == "10.0.2.2" ||
            host == "127.0.0.1" ||
            host.startsWith("192.168.") ||
            host.startsWith("10.")
    }
}
