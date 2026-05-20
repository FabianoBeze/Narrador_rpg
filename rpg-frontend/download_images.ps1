$racesDir = "public/images/races"
if (!(Test-Path -Path $racesDir)) {
    New-Item -ItemType Directory -Force -Path $racesDir
}

# Base URL for Wesnoth portraits
$baseUrl = "https://raw.githubusercontent.com/wesnoth/wesnoth/master/data/core/images/portraits"

# Map Race to Wesnoth File
$images = @{
    "Humano.webp"    = "$baseUrl/humans/general.webp"          # Human General - Looks heroic
    "Elfo.png"       = "https://commons.wikimedia.org/wiki/Special:FilePath/2010-01-portrait_cendrea.png" # Keep the one user liked
    "Anao.webp"      = "$baseUrl/dwarves/lord.webp"            # Dwarf Lord - High quality beard/armor
    "Halfling.webp"  = "$baseUrl/humans/thief.webp"            # Thief - Valid proxy for Halfling Rogue
    "Draconato.webp" = "$baseUrl/drakes/blademaster.webp"      # Drake Blademaster - Very cool dragon warrior
    "Tiefling.webp"  = "$baseUrl/undead/dark-adept.webp"       # Dark Adept - Ominous, hooded, magic user (fits Warlock/Tiefling)
}

foreach ($name in $images.Keys) {
    echo "Downloading $name..."
    $url = $images[$name]
    $output = Join-Path $racesDir $name
    try {
        # -UserAgent is often required
        Invoke-WebRequest -Uri $url -OutFile $output -UserAgent "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
    }
    catch {
        echo "Failed to download $name from $url"
        echo $_.Exception.Message
    }
}
