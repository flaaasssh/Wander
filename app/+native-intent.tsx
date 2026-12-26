// The iOS share extension launches wander://dataUrl=...; keep Expo Router
// on a valid screen while expo-share-intent receives the original native URL.
export function redirectSystemPath({path}: {path:string;initial:boolean}) {
 if(/^wander:\/\/dataUrl=wanderShareKey(?:#|$)/i.test(path)||/^\/?dataUrl=wanderShareKey(?:#|$)/i.test(path))return '/inbox';
 return path;
}
