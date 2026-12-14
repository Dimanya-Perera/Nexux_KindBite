# Loading logo entrance

Four transparent PNG layers preserve the original pixels of the logo supplied for
the logo entrance animation. `LoadingLogo.tsx` ports the Remotion motion to React
Native so Android, iOS, and web use the same artwork without a video decoder or
additional runtime dependencies.

The green ribbon starts at 0 ms, gold at 150 ms, heart at 430 ms, and leaf at
980 ms. The logo settles at 1950 ms and holds until the existing loading screen
replaces itself with `/language` at 3530 ms. Reduced motion displays the complete
logo immediately and retains the screen's existing 1200 ms handoff. Unmounting or
changing the motion preference stops the old animation.

Screen owner: Dasun Jayasanka (dev1). Implementation and handoff are recorded in
[issue #107](https://github.com/Dimanya-Perera/Nexux_KindBite/issues/107).

Only the logo entrance changes; the reference logo dimensions, copy, progress
indicator, screen backdrop, and entry routes stay as authored in LoadingScreen.
