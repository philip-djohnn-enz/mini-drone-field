# Mini drone test field

A 3D drone flight simulator. The computer shows the island and the drone. A phone is the tilt remote.

1. Open the site on a computer.
2. Scan the code on the screen with the phone.
3. Tap **Use as remote**, allow motion, then tap **Take off**.
4. Hold the big pad. Tilt the phone to move and twist it to turn.

Keyboard: arrows steer, A and D turn, W and S change height, Space takes off or lands, X stops.

The phone talks straight to the computer over WebRTC. The free [PeerJS](https://peerjs.com) service introduces them.
Uses [three.js](https://threejs.org), [PeerJS](https://github.com/peers/peerjs) and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), all MIT licensed.
