<img src="assets/banner.svg" width="100%" alt="Tigen. Games, code, virtualization and art. An observatory in the Andes at blue hour, dome open and lit from inside.">

Hi, I'm **Tigen**, from Santiago, Chile 🇨🇱

By day I chase failures through VMware infrastructure. By night I take PC ports apart, lock them at 60 FPS, and wonder why the shader cache is compiling again.

That's an observatory up there. Same job, really: stay up late and keep looking until you find the cause.

**[Step inside the observatory](https://benjamingalaz.github.io/benjamingalaz/)** and play with the interactive version of this page.

### Four things I can't leave alone

<table>
<tr>
<td width="50%" valign="top"><img src="assets/juegos.svg" width="100%" alt="Frame-time bars going from spikes to a flat line"><br><b>Games</b><br>60 FPS locked beats 144 FPS stuttering. RTSS is religion.</td>
<td width="50%" valign="top"><img src="assets/codigo.svg" width="100%" alt="Shader tiles compiling one by one until all are cached"><br><b>Code</b><br>Rust, C++ and Direct3D. Texture streaming, thread scheduling, and shaders that compile at the worst moment.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="assets/virtualizacion.svg" width="100%" alt="A host fails and its virtual machine restarts on another host"><br><b>Virtualization</b><br>vSphere, vSAN, vCenter. A host dies, the work goes on, and I want to know why it died.</td>
<td width="50%" valign="top"><img src="assets/arte.svg" width="100%" alt="One frame wiping between a cold mountain night and a warm beach evening"><br><b>Art</b><br>Palettes, light and interfaces. Change the color and you change the mood.</td>
</tr>
</table>

### Mini boss: vCenter won't start

It worked yesterday. Nobody touched anything (they always say that). What do you check first?

<details><summary><b>Restart every service and pray</b></summary><br>The services go down and stay down. You now have the same problem and less uptime.</details>
<details><summary><b>Look at the certificates</b></summary><br>Critical hit. An expired STS certificate can keep vCenter services from starting, and it expires without warning. The loot is in <a href="https://github.com/benjamingalaz/VMware-Broadcom-KBs">my KB notes</a>.</details>
<details><summary><b>Reinstall everything</b></summary><br>It might even work. You will never know what broke, and it will be back.</details>

### Inventory

| Slot | Equipped |
| --- | --- |
| Main hand | Rust, C++, Direct3D, Shell |
| Off hand | vSphere, vSAN, vCenter, Linux |
| Headset | Too many IEMs, one more DAC than needed |
| Soundtrack | Industrial metal, heavy riffs, cinematic scores |
| Consumable | Coffee |

### Save files

| Project | What it does |
| --- | --- |
| [frametime-lab](https://github.com/benjamingalaz/benjamingalaz/tree/main/frametime-lab) | Finds the stutter your FPS average hides. Rust, no dependencies. |
| [cluster-playground](https://github.com/benjamingalaz/benjamingalaz/tree/main/docs/cluster-playground) | Kill a host and see which virtual machines come back. [Play it](https://benjamingalaz.github.io/benjamingalaz/cluster-playground/). |
| [palette-lens](https://github.com/benjamingalaz/benjamingalaz/tree/main/docs/palette-lens) | Shows why an image works: palette, light structure, readable pairs. [Try it](https://benjamingalaz.github.io/benjamingalaz/palette-lens/). |
| [VMware-Broadcom-KBs](https://github.com/benjamingalaz/VMware-Broadcom-KBs) | Which official article to open for each vCenter symptom. In Spanish. |
| [lastbeltexam](https://github.com/benjamingalaz/lastbeltexam) | Level 1. My Java final from 2023, with Spring Boot and MySQL. |
