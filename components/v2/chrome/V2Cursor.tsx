/** decorative cursor companion (fine pointers only); the native cursor stays */
export function V2Cursor() {
  return (
    <div className="v2-cur" id="v2Cur" aria-hidden="true">
      <span className="v2-cur-ring" />
      <span className="v2-cur-dot" />
    </div>
  );
}
