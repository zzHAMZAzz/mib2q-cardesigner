# MMI car customizer

> **A fork with one more rim and some extras for the A4 Avant.** All the rest is the work of [wrngwrld](https://github.com/wrngwrld) and their
> [mmi-car-customizer](https://github.com/wrngwrld/mmi-car-customizer). Thank you with all my heart for this wonderful project,
> and for sharing it!

**Your own car on the MMI screens of your Audi.** Audi shows everybody the same silver car. This gives it your paint, your
rims, your ride height and your bumpers, on every MMI screen that shows the car. You design it on your phone, in the
driver's seat.

> [!WARNING]
> **You install this at your own risk.** It changes files on the MMI of your car. If something goes wrong, the MMI may no longer
> start and need a repair, and Audi or your dealer may refuse to cover it. There is no warranty, and as far as the law allows
> nobody in this project is liable for any damage or cost. Not made, checked or supported by Audi.
> [What can go wrong, and how to prepare](#before-you-start)

![Animation: Audi's silver A4 Avant turns into your car, step by step: paint, black optic, rims, lowered, RS4 and S line bumpers](docs/img/film.webp)

**[Open the customizer](https://matze89x.github.io/mib2q-cardesigner/)** ·
**[Download](https://github.com/wrngwrld/mmi-car-customizer/releases)** ·
**[Install it](#the-easy-way-from-your-phone)** ·
**[Which cars](#which-cars)** ·
**[Undo it](#undo)**

> **For two firmwares only:** MIB2 High with `MHI2Q_ER_AUG22_P5092_MU1329`, in an A4, A5, Q2, Q5 or Q7, or with
> `MHI2_ER_AU37x_P5089_MU1326`, in an A3 or S3 (8V). You need an SD card with M.I.B. ("More Incredible Bash"). Not sure? [Before you start](#before-you-start) tells you what you need.

## This is what it looks like in the car

![Two screenshots from the MMI: a green, lowered A4 Avant with S line bumpers in the main menu and in Audi drive select](docs/img/in-the-car.jpg)

Screenshots taken on the MMI of an A4 Avant, with v1.5. The other pictures on this page are from the customizer's preview, which
draws the MMI's own 3D model with its own materials and lights, or from Audi's own MMI software running on a computer, where
the text below them says so. Drive select and 25 pages of the car menu were compared with
screenshots from the car: they match nearly pixel for pixel.

![Three photos of the MMI of an S3 Sportback: the lowered grey car in the main menu, in Audi drive select and on the central locking page](docs/img/in-an-s3.jpg)

An S3 Sportback with v1.8.3. Photos by its owner, Top_Chance4446 on Reddit. Thank you!

## What you can change

![Audi drive select twice: Audi's silver A4 Avant, and the same car in black, lowered, with S line bumpers and other rims](docs/img/before-after.jpg)

*Audi drive select before and after. Audi's own MMI software, running on a computer.*

| Option | What you can have |
|---|---|
| **Paint** | eight presets or any colour, from satin to high gloss, with weak or strong reflections |
| **Deep black** | black paint as in Audi's studio pictures, with six light styles (one made after Audi's photos) |
| **Black optic** | rings, badges, window trim, roof rails and grille frame in gloss black |
| **Mirror caps** | body colour, aluminium as on the S and RS models, black or any colour (from v1.9 on) |
| **Rims** | ten designs in every size from 17 to 23 inch (A3 to 21, Q2 to 22, Q5 and Q7 to 24) |
| **Bumpers** | Audi's standard ones, S line, or RS4 with its wide wings (A4 Avant and sedan) |
| **Ride height** | from stock down to the ground, as with an air suspension |
| **Windows** | from Audi's tint to nearly black, on the A4 Avant also for the rear windows alone |
| **A4 Avant extras** | chrome rings and emblems, no lettering at the rear, *quattro* in the grille, twin chrome tailpipes, an S line front, a larger car in the 360° view |
| **Your car as a picture** | a large PNG with a clear background, from the free view |
| **Boot animation** | Audi's start-up film with your car in it and your model's lettering |
| **Menus** (test version) | twelve own designs with your car in them, in place of Audi's: Halo, Scan, Tunnel, Above, Front, Silhouette, Horizon, Wheel, Night, Letters, Strips, Stage |

**Menus.** One switch installs all twelve. They cover the main menu, settings, drive select, car settings, radio and media. Which one is on
you choose in the MMI under *MMI settings, Design*, and it stays when you install another look. In most designs the car's lamps go along: the indicators flash with the real ones, and seen from behind the brake
lights come on too. With Audi's own design it is the same for the car in the main menu, and with every design for the 3D car in drive select and in the car menu. They need the firmware `MHI2Q_ER_AUG22_P5092` (MU1329), in an A3 or S3 `MHI2_ER_AU37x_P5089` (MU1326), whose smaller screen they are laid out for. An earlier test version has run
**in one real car**, an A4 Avant; everything else has only run in Audi's own MMI software on a computer. Make the [rescue card](rescue_card/README.md) of v1.9 (or v1.9-beta1) or newer first: older ones do not remove them.

![Twelve main menus with a black A4 Avant in them: Halo, Scan, Tunnel, Above, Front, Silhouette, Horizon, Wheel, Night, Letters, Strips and Stage](docs/img/menus.jpg)

![Halo, the ninth: a black A4 Avant before a ring of light in the main menu, on the radio page, in drive select and in the settings](docs/img/halo.jpg)

*Audi's own MMI software with the new menus, running on a computer. The last picture is Halo: the light follows the knob and glides over the car.*

**A4 Avant extras.** Each has its own switch, and all are off until you turn them on. *Deep black* and its light styles come with any black
paint; with such a paint the grey wind of drive select *Dynamic* is left out, so that the Avant still looks like one. These have run in the
customizer's preview only, **not in a car yet**.

![A black A4 Avant from the front and from behind: chrome rings, 5-V-spoke rims, twin tailpipes, dark rear windows](docs/img/a4-avant-extras.jpg)

*Drawn by the customizer's free view.*

**Rims.** Five are Audi's own and fit every car, so an A4 can wear the Q7's. The other five were modelled for this project, the 5-V-spoke after Audi Sport 8W0601025EA.

<img src="docs/img/rim-5-v-spoke.jpg" width="280" alt="The 5-V-spoke from the front: diamond-cut arms on anthracite">

![Nine of the rims: Audi's from the A4, A5, Q2, Q5 and Q7, and 5-Y-spoke, Rotor, 5-twin-spoke and 10-Y-spoke](docs/img/rims.jpg)

**Bumpers.** S line is the front, grille and rear of model year 2019. RS4 brings the honeycomb grille, the large intakes, the
oval tailpipes and the wider body.

![Front and rear of an A4 Avant with the standard, S line and RS4 bumpers](docs/img/bumpers.jpg)

## Where you see it

![One look on all screens: car menu and drive select, boot animation, main menu, navigation compass, parking aid, trailer assist](docs/img/screens.jpg)

The virtual cockpit behind the steering wheel is a separate unit with its own software. It is **not** changed.

## On your phone, over the car's own Wi-Fi

You prepare the SD card once and leave it in the car. After that you need no computer and no app.

![Four phone screens: the car in 3D, the settings, "Your look is on its way", and the Tools page](docs/img/phone.webp)

1. **Start the script.** The MMI shows an address and a PIN.
2. **Open the address on your phone.** The customizer comes straight from your car, with your car's own files already in it.
3. **Design your car** in 3D and check it on every screen.
4. **Tap *Install on the MMI*.** Your phone builds the files, the MMI checks and installs them, and restarts in your new look.

Change it as often as you like, or tap *Put Audi's originals back*. The page can do a bit more:

- **A ready-made look** (v1.9 test versions): build the package on a computer, and the Tools page installs it. The phone then draws nothing,
  which saves minutes, above all with the own menus.
- **Updates:** when there is a new version, your phone downloads it and puts it on the card in the car. No internet in your
  garage? Download the zip at home and choose it on the Tools page.
- **Screenshots of the MMI:** take one, or a series while you go through the menus.
- **What is installed, logs and a report** in one file, for when something does not work.
- **A picture to share:** saves the view of your car, large and with its name.

## Which cars

![Nine of the cars in different looks](docs/img/cars.jpg)

| Car | Rims | Lower by up to | State |
|---|---|---|---|
| **A4 Avant** (B9) | 17 to 23 inch | 20 cm (RS4: 17) | **tried in a car** |
| A4 sedan (B9) | 17 to 23 inch | 20 cm (RS4: 17) | built and checked on a computer |
| A4 allroad (B9) | 17 to 23 inch | 19 cm | built and checked on a computer |
| A5 Sportback, Coupé, Cabriolet (F5) | 17 to 23 inch | 17 cm | built and checked on a computer |
| **A3 / S3 Sportback** (8V) | 17 to 21 inch | 16 cm | **tried in a car** (an S3, with v1.8.3) |
| A3 / S3 three-door, sedan, Cabriolet (8V) | 17 to 21 inch | 16 cm | new in v1.8, built and checked on a computer |
| Q2 | 17 to 22 inch | 24 cm | built and checked on a computer |
| Q5 (FY) | 18 to 24 inch | 25 cm | built and checked on a computer |
| Q7 (4M) | 20 to 24 inch | 31 cm | built and checked on a computer |

Left- and right-hand drive. Not the plug-in hybrids of the A3, Q5 and Q7 (e-tron): they have a car menu file of their own.

![Audi drive select with each of the nine cars, every one in its own paint and rims](docs/img/cars-mmi.jpg)

*The nine cars without the A3s in Audi's own MMI software, running on a computer. The four A3s have run in theirs too. Only the A4 Avant and an S3 Sportback have been tried in a real car so far.*

**What has been tried in a real car so far:** an A4 Avant with an iPhone, from the PIN to the restart, with several paints, black
optic, S line and RS4 bumpers, the A5's rims, 5-Y-spoke, Rotor and 5-twin-spoke, lowered down to the ground, with the boot animation,
screenshots from the Tools page and an update over the phone. The other rims and the other cars have not been in a car yet,
except for an S3 Sportback with v1.8.3: installed over the phone, and its owner says it works.

**You have one of the others? You can help.** Try it and [tell us how it went](https://github.com/wrngwrld/mmi-car-customizer/issues),
best with a few screenshots from the Tools page. A different model or firmware? Run
[only the backup](docs/install.md#2-copy-the-original-files-from-your-car-backup-mode), which changes nothing, and
[post its log](https://github.com/wrngwrld/mmi-car-customizer/issues/new?template=my-car.yml).

> **Which version?** Every car besides the A4 Avant and sedan, and the Tools page, need **v1.5** or newer, the A3s **v1.8.4**, from
> [Releases](https://github.com/wrngwrld/mmi-car-customizer/releases).

## Before you start

**What can go wrong.** This changes files of the MMI. In the worst case it no longer starts until it is repaired. Make the
[rescue card](rescue_card/README.md) before you install anything. It has not been needed so far, so it is also untried.

**It is your decision and your responsibility.** Whoever installs this does so at their own risk. The software is free and
comes as it is, without any warranty ([license](LICENSE)). As far as the law allows, nobody who works on this project is liable
for damage to the car, the MMI or its data, for what a repair costs, or for warranty that Audi or a dealer refuses afterwards.
If you do not want to take that risk, do not install it: the preview works without touching your car. Install only while the
car is parked.

**What the installer does about it:**

- **It checks first.** It only changes files that are exactly Audi's or exactly ones this project made (SHA-256). If the car menu's
  file, the 3D car itself, is neither, it stops, changes nothing and says why. So nothing happens on the wrong firmware.
- **It leaves other mods alone** (v1.8.2 or newer). A picture file that another mod has changed, such as the parking aid's by one for a
  fullscreen rear camera, stays exactly as it is, also when you undo. The look goes on all other screens.
- **It saves Audi's files** from your MMI to the SD card before the first change.
- **It writes carefully.** Each new file is written next to the old one, checked, and only then swapped in. If the result is not
  right, the old one goes back.
- **It touches little.** Four or five files with the 3D model and the pictures of the car, and the boot animation if you choose
  one. The own menus, if you choose them, add a program file and a folder of pictures, and undoing removes both. No coding, no adaptations, no other software.
- **It writes a log** of every run to the card.

**What you need:**

- The right MMI and firmware (see above). M.I.B. shows yours.
- An SD card with [M.I.B.](https://github.com/Mr-MIBonk/M.I.B._More-Incredible-Bash) and access to the Green Engineering Menu. M.I.B.
  explains how to set that up.
- A second SD card for the rescue card.
- The engine running or a battery charger connected. The MMI must not switch off while it installs.

**Audi's files are not in this repository.** They are Audi's. You use the ones from your own car, and they stay with you: the
customizer runs in your browser and uploads nothing.

## The easy way: from your phone

You need a computer only once, to prepare the two SD cards.

1. Download `a4carmenu-wifi-card-….zip` from [Releases](https://github.com/wrngwrld/mmi-car-customizer/releases). Unzip it and copy the
   **contents** of its `mod` folder into the `mod` folder on your M.I.B. card. Replace files when asked.
2. In the car, switch on the MMI's Wi-Fi hotspot and connect your phone to it.
3. Put the card in and open the Green Engineering Menu → **m.i.b.** → **Advanced Settings** → **Run Custom Script** (older M.I.B.:
   *Run individual script*).
4. The script copies original files to the card: the A4's, or on an A3 or S3 the A3's. This takes a minute or two, only the first time. Then it shows an address such as
   `http://10.173.189.1:49152` and a PIN. Nothing on the MMI has been changed so far.
5. Open the address on your phone, with the `http://` and the number at the end, and enter the PIN. If the phone complains that this Wi-Fi
   has no internet, stay connected.
6. Choose your car at the top. If it is not an A4 Avant, an A4 sedan or an A3, this copies its original files to the card.
7. **The first time, stop here and make the [rescue card](rescue_card/README.md)** with the files that are now in `a4carmenu_backup/`. Then
   start the script again.
8. Choose your look and tap **Install on the MMI**. Building takes the phone one to three minutes, with the own menus much
   longer. Leave the page open until it says
   *Your look is on its way*.
9. Watch the MMI: `written and checked` for every file, 20 seconds of saving, `DONE`, restart.

The page stays open for 30 minutes at most. After that, start the script again. If the MMI then shows a Java error (*Thread is already started*),
it is from the engineering menu itself and does no harm: go back once, and the new PIN is there. How it works inside, and how it is protected:
[`wifi_card/README.md`](wifi_card/README.md).

## Step by step

With a computer instead of the phone: copy the original files from your car, make the rescue card, design your car in the
[customizer](https://wrngwrld.github.io/mmi-car-customizer/), and install the zip it makes.

**[The full guide with every step](docs/install.md)** takes about 30 minutes the first time.

![The customizer in a browser: 3D preview on the left, settings on the right](docs/img/customizer.jpg)

## Undo

- **On the phone:** tap *Put Audi's originals back*.
- **With the SD card:** leave the package you installed on the card, write `restore` into `mod/a4carmenu/MODE` and run the script again.

Both bring back Audi's files and menus, and the boot animation that was there before. A full firmware update of the MMI also restores
everything, but it removes your other mods too.

## If something goes wrong

| What you see | What to do |
|---|---|
| `FAILED` on the MMI | **Do not restart.** Read the line before it. Either nothing was changed, or the file it was writing was put back. Run it again, or restore. |
| `… is not the file this package was made for` | Your firmware is different, or another mod changed that file. Nothing was changed. If it names a file other than `CARMENU_…`, your card is older than v1.8.2: that one works next to other mods. |
| *Parking aid: changed by another mod* | No error. That file stays as it is, the other screens get your look. |
| The phone does not find the page | Is it in the car's Wi-Fi? Type the address with `http://` and the number at the end. |
| The MMI does not restart by itself | Run the script again and tap *Restart the MMI* on the Tools page. |
| The Audi logo comes over and over | Use the [rescue card](rescue_card/README.md). |

Still stuck? Make a report on the Tools page, or take `a4carmenu_log.txt` from the card, and
[open an issue](https://github.com/wrngwrld/mmi-car-customizer/issues). Screenshots show what was on the screen, so look at them before
you share them.

## Good to know

- **Changing your look** needs no restore in between. Other mods that use M.I.B.'s `custom.sh`, such as a CarPlay script, are replaced on the
  card only. What they installed in the car stays.
- **Parking aid and trailer assist** keep the stock ride height, because the MMI draws its signs around the car.
- **Some pictures of the car menu** are laid over the car, for example the seats or the headlights' glow. They are drawn for the stock
  height, so on those pages the car is raised again.
- **Your MMI plays no boot animation today?** It may play yours once you install one.
- **More details and limits:** [`docs/how-it-works.md`](docs/how-it-works.md#limits).

## For developers

No build step, no framework: the customizer is plain JavaScript that takes Audi's `.kzb` files apart, changes them in place
and packs them again, byte for byte the same size. [`docs/how-it-works.md`](docs/how-it-works.md) explains the file format, the
rims, the bumpers, the boot animation, the tests and how to add a car.

## Thanks

- [M.I.B.](https://github.com/Mr-MIBonk/M.I.B._More-Incredible-Bash), without which none of this could be installed
- [Toprr](https://github.com/Toprr/audi-a6-a7-c7-mib2-high-diy-info-database-carplay-cockpit-overlay-vehicle-data-3d-car-model-kzb-mods)
  for the notes on the KZB format
- [HightowerxXXx](https://github.com/HightowerxXXx) for working out how parts are found in the car menu's files, and the format of the
  [boot animation](https://github.com/HightowerxXXx/MHI2Q_Startanimation)
- [fflate](https://github.com/101arrowz/fflate) (MIT) and the [Archivo](https://github.com/Omnibus-Type/Archivo) typeface (OFL)
- the typefaces of the own menus, all OFL: Archivo, [Montserrat](https://github.com/JulietaUla/Montserrat), [Saira](https://github.com/Omnibus-Type/Saira),
  [Jost](https://github.com/indestructible-type/Jost), [Barlow](https://github.com/jpt/barlow) and [Sora](https://github.com/sora-xor/sora-font), cut down by [menus/fonts.py](menus/fonts.py)

## License

[MIT](LICENSE) for the code in this repository. It does not cover Audi's files, which are not included. Not made, checked or supported
by Audi or Volkswagen, and not affiliated with them, M.I.B. or anyone else.
