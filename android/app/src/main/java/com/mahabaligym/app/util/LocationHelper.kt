package com.mahabaligym.app.util

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationManager
import android.os.Build
import android.os.CancellationSignal
import androidx.core.content.ContextCompat
import com.mahabaligym.app.data.model.Coords
import kotlinx.coroutines.suspendCancellableCoroutine
import java.util.Locale
import kotlin.coroutines.resume
import kotlin.math.*

data class GpsPunchPayload(
    val latitude: Double,
    val longitude: Double,
    val locationLabel: String,
    val distanceMeters: Int? = null
)

object LocationHelper {

    fun hasLocationPermission(context: Context): Boolean {
        val fine = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val coarse = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        return fine || coarse
    }

    fun haversineMeters(lat1: Double, lon1: Double, lat2: Double, lon2: Double): Int {
        val earthRadiusMeters = 6371000.0
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2).pow(2.0) +
            cos(Math.toRadians(lat1)) * cos(Math.toRadians(lat2)) * sin(dLon / 2).pow(2.0)
        val clamped = min(1.0, a)
        return (earthRadiusMeters * 2.0 * atan2(sqrt(clamped), sqrt(1.0 - clamped))).roundToInt()
    }

    @SuppressLint("MissingPermission")
    suspend fun capturePunchLocation(
        context: Context,
        gymCoords: Coords,
        openLocationAllowed: Boolean
    ): Result<GpsPunchPayload> {
        if (!hasLocationPermission(context)) {
            return if (openLocationAllowed) {
                Result.success(
                    GpsPunchPayload(
                        latitude = 0.0,
                        longitude = 0.0,
                        locationLabel = "Open Location Authorized (GPS Permission Skipped)"
                    )
                )
            } else {
                Result.failure(
                    SecurityException("Location permission is required to punch in/out within the gym geofence.")
                )
            }
        }

        val loc = readCurrentOrLastLocation(context)
        if (loc == null) {
            return if (openLocationAllowed) {
                Result.success(
                    GpsPunchPayload(
                        latitude = 0.0,
                        longitude = 0.0,
                        locationLabel = "Open Location Authorized (GPS Unavailable)"
                    )
                )
            } else {
                Result.failure(
                    IllegalStateException("Unable to read live GPS coordinates. Ensure Location services are turned on.")
                )
            }
        }

        val lat = String.format(Locale.US, "%.6f", loc.latitude).toDouble()
        val lng = String.format(Locale.US, "%.6f", loc.longitude).toDouble()
        val distance = haversineMeters(lat, lng, gymCoords.lat, gymCoords.lng)
        val label = if (distance <= 20) {
            "Mahabali Arena, Sector 18 (GPS • ${distance}m away)"
        } else {
            "Live GPS (${String.format(Locale.US, "%.5f", lat)}°N, ${String.format(Locale.US, "%.5f", lng)}°E • ${distance}m from Arena)"
        }
        return Result.success(
            GpsPunchPayload(
                latitude = lat,
                longitude = lng,
                locationLabel = label,
                distanceMeters = distance
            )
        )
    }

    @SuppressLint("MissingPermission")
    private suspend fun readCurrentOrLastLocation(context: Context): Location? {
        val manager = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
            ?: return null

        val providers = listOf(
            LocationManager.GPS_PROVIDER,
            LocationManager.NETWORK_PROVIDER
        ).filter { runCatching { manager.isProviderEnabled(it) }.getOrDefault(false) }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R && providers.isNotEmpty()) {
            for (provider in providers) {
                val fresh = suspendCancellableCoroutine<Location?> { cont ->
                    val signal = CancellationSignal()
                    cont.invokeOnCancellation { signal.cancel() }
                    runCatching {
                        manager.getCurrentLocation(
                            provider,
                            signal,
                            context.mainExecutor
                        ) { location ->
                            if (cont.isActive) cont.resume(location)
                        }
                    }.onFailure {
                        if (cont.isActive) cont.resume(null)
                    }
                }
                if (fresh != null) return fresh
            }
        }

        return providers.firstNotNullOfOrNull { provider ->
            runCatching { manager.getLastKnownLocation(provider) }.getOrNull()
        } ?: runCatching { manager.getLastKnownLocation(LocationManager.PASSIVE_PROVIDER) }.getOrNull()
    }
}
