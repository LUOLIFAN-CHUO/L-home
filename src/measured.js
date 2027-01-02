// 1K, in centimetres. Anchor each measured run at the existing door or
// kitchen end. The door leaf and the unmeasured window recess remain estimates.
export const doorEnd = 85;
export const corner = doorEnd + 220;
export const kitchenEnd = 221.5;
export const divider = kitchenEnd + 235;
export const column = divider + 150;

// Looking from the balcony: the kitchen end wall projects 60 cm. Only
// its thickness and the longitudinal extent of the soffit are estimated.
export const side = 7;
export const returnDepth = 60;
export const clearWidth = 290;
export const wideWall = side + returnDepth + clearWidth;
export const pier = [213, side, kitchenEnd - 213, returnDepth];
export const soffit = globalThis.L_HOME_MEASURED
  ? [kitchenEnd, side, column - kitchenEnd, returnDepth]
  : null;
export const clearance = 200;

// Measured to the back face of the open door. Its 4 cm thickness is estimated.
export const behindDoor = 60;
export const hingeY = wideWall - behindDoor - 2;
export const jambY = hingeY - doorEnd;
