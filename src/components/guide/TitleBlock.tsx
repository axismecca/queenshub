/** Page title strip: sheet number, title, and the date its facts were last checked. */
export default function TitleBlock({
  no,
  title,
  stamp,
}: {
  no: string;
  title: string;
  stamp: string;
}) {
  return (
    <div className="tblock">
      <p className="tblock-no">{no}</p>
      <p className="tblock-title">{title}</p>
      <p className="tblock-org">Queenshub · A guide to the Borough of Queens</p>
      <p className="tblock-stamp">{stamp}</p>
    </div>
  );
}
