# RHEL 10 RHCSA (EX200) 3D Quest Studio

An interactive, walkable **3D Red Hat Enterprise Linux 10 (EX200) Certification Lab & Exam Simulator** built with **Three.js**, **xterm.js**, **WebXR**, and the **Web Audio API**. Engineered 100% client-side with zero backend dependencies so it runs locally or deploys statically to Vercel, Cloudflare Pages, or Docker/Nginx.

## Key Features

- **Walkable 3D Grand Rotunda & 4 Skill-Tiered Wings (`js/studio_scene.js`)**
  - Open-air obsidian marble Rotunda with gilded compass inlay, brass chandelier lighting, Art Deco fluted hallway walls, walnut wainscot, and PBR `PMREMGenerator` IBL lighting.
  - 4 dedicated hallways (**Beginner**, **Adept**, **Expert**, **Practice Exam Arena**) with animated GLSL Stargate portals that warp your skeletal-animated 3D avatar (`RobotExpressive.glb`) into isolated 2-story Subject Rooms.
  - Spring-arm wall-safe 3rd-person camera (`[V]` for 1st-person), scroll-wheel FOV zoom, `Prev [` / `Next ]` room cycling, Xbox Controller with haptics, Meta Quest 3 WebXR, and iPad touch controls (`?touch=1`).
- **10-Module Zero-to-Hero Lecture Hall (`js/lecture_hall.js`)**
  - Structured Beginner-to-EX200 curriculum covering Filesystem & Vim, Users/Groups/Sudo, SGID & ACLs, DNF Repos & RHEL 10 Flatpak, Networking & Chrony, SELinux & Firewalld (Port 82), Swap/LVM/Online Resize, Archives/Find/Grep, Cron/Systemd Timers/Autofs, and `rd.break` Boot Recovery.
  - Concise 3-bullet lessons, EX200 exam spec checklists, Web Speech API voice narration, and embedded hands-on practice per module.
- **Side-by-Side Split-Screen Exam Workbench (`js/terminal_engine.js`, `js/rhel10_xterm.js`)**
  - Left pane displays crisp EX200 bullet specs, a live **"DO THIS RIGHT NOW"** step-by-step guide (`Insert Into Terminal` & `Do It For Me (Watch)`), and a live verification checklist.
  - Right pane provides a full-height interactive **xterm.js** RHEL 10 Bash shell with Tab completion, command history, a live Flag Decoder Ribbon, and **2D Focus Mode (`[F]`)**.
- **300-Point Timed EX200 Practice Exam Simulator**
  - Simulates a 3-hour Red Hat EX200 exam across `node1` and `node2` with task flagging, post-reboot persistence audits, and automated Pass/Fail grading (`210/300` threshold).

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **3D Engine & Models** | Three.js (r128), `GLTFLoader`, `AnimationMixer`, PBR `PMREMGenerator`, GLSL Portal Shaders |
| **Interactive Shell** | `xterm.js` + `xterm-addon-fit`, custom RHEL 10 command parser & regex verifier |
| **Input & Audio** | Keyboard/Mouse Spring-Arm Camera, Gamepad API (Xbox + Haptics), WebXR, Web Audio API |
| **Deployment** | Static HTML/CSS/JS, `Dockerfile` (Nginx), `vercel.json` |

## Quick Start

```bash
git clone https://github.com/<your-username>/rhcsa-rhel10-3d-studio.git
cd rhcsa-rhel10-3d-studio
python -m http.server 8092
```
Open **http://localhost:8092** in your browser.

### Deploy with Docker
```bash
docker build -t rhcsa-rhel10-3d-studio .
docker run -p 8080:80 rhcsa-rhel10-3d-studio
```

### Deploy to Vercel / Cloudflare Pages
Connect the repository as a static site (Framework Preset: `Other`, Build Command: none, Output Directory: `.`).

## Controls

| Input | Action |
| :--- | :--- |
| `WASD` / Arrows / `Shift` / `Space` | Walk / Sprint / Jump |
| Mouse Drag / Scroll Wheel | Orbit Look / FOV Zoom (`30°–75°`) |
| `E` or Click | Enter Portal / Open Terminal |
| `V` / `F` / `[` `]` / `0`–`4`, `9` | 1st/3rd Person / 2D Focus / Cycle Wings / Quick-Jump |
| Xbox Controller / Meta Quest 3 / Touch | Full native support |

## Disclaimer & Credits

- **Trademark Notice:** Independent open-source study simulator aligned to public Enterprise Linux 10 / EX200 exam objectives. Not affiliated with, sponsored by, or endorsed by Red Hat, Inc. Red Hat, RHEL, and RHCSA are registered trademarks of Red Hat, Inc.
- **3D Assets:** `RobotExpressive.glb`, `DamagedHelmet.glb`, `Flamingo.glb`, `Parrot.glb`, and `PrimaryIonDrive.glb` are open-source Three.js / Khronos glTF sample models (CC0 / MIT).

## License

MIT — see [LICENSE](LICENSE).
