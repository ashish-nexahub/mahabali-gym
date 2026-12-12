package com.mahabaligym.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val AmberGold = Color(0xFFF59E0B)
val AmberDark = Color(0xFFD97706)
val AmberSoft = Color(0xFFFEF3C7)
val Obsidian = Color(0xFF09090B)
val Zinc900 = Color(0xFF18181B)
val Zinc800 = Color(0xFF27272A)
val Zinc100 = Color(0xFFF4F4F5)
val Zinc50 = Color(0xFFFAFAFA)
val Emerald = Color(0xFF10B981)
val Rose = Color(0xFFF43F5E)
val Sky = Color(0xFF0EA5E9)

private val LightColors = lightColorScheme(
    primary = AmberDark,
    onPrimary = Color.White,
    primaryContainer = AmberSoft,
    onPrimaryContainer = Color(0xFF451A03),
    secondary = Zinc800,
    onSecondary = Color.White,
    tertiary = Emerald,
    background = Zinc50,
    onBackground = Obsidian,
    surface = Color.White,
    onSurface = Obsidian,
    surfaceVariant = Zinc100,
    onSurfaceVariant = Color(0xFF52525B),
    outline = Color(0xFFE4E4E7),
    error = Rose
)

private val DarkColors = darkColorScheme(
    primary = AmberGold,
    onPrimary = Obsidian,
    primaryContainer = Color(0xFF451A03),
    onPrimaryContainer = AmberSoft,
    secondary = Color(0xFFE4E4E7),
    onSecondary = Obsidian,
    tertiary = Emerald,
    background = Obsidian,
    onBackground = Color(0xFFFAFAFA),
    surface = Zinc900,
    onSurface = Color(0xFFFAFAFA),
    surfaceVariant = Zinc800,
    onSurfaceVariant = Color(0xFFA1A1AA),
    outline = Color(0xFF27272A),
    error = Rose
)

@Composable
fun MahabaliGymTheme(
    darkTheme: Boolean,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}
