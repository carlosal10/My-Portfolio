import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { installationAsset, installationFilters, installations, type Installation } from "./installations";
import { whatsappLink } from "./content";
import "./installations.css";

export default function InstallationGallery() {
  const [filter, setFilter] = useState<string>("All installations");
  const [selected, setSelected] = useState<Installation | null>(null);
  const [slide, setSlide] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!selected || !dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  const changeSlide = (direction: number) => {
    if (selected) setSlide((current) => (current + direction + selected.photos.length) % selected.photos.length);
  };
  const photo = selected?.photos[slide];

  return (
    <div className="installation-section">
      <div className="filter-row" role="group" aria-label="Filter installations">
        {installationFilters.map((value) => (
          <button key={value} className={filter === value ? "filter selected" : "filter"} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value}</button>
        ))}
      </div>
      <div className="installation-grid" aria-live="polite">
        {installations.filter((item) => filter === "All installations" || item.category === filter).map((item) => (
          <button className="installation-card" key={item.id} aria-label={`View ${item.title} gallery`} onClick={() => { setSlide(0); setSelected(item); }}>
            <div className="installation-cover">
              <img src={installationAsset(item, item.photos[0], true)} alt={item.photos[0].caption} loading="lazy" decoding="async" style={{ objectPosition: item.photos[0].position }} />
              <span>{item.photos.length} photographs</span>
            </div>
            <div className="installation-copy">
              <p className="eyebrow">{item.category}</p>
              <h3>{item.title}<ArrowUpRight size={20} aria-hidden="true" /></h3>
              <p>{item.description}</p>
              <span className="installation-view">Explore gallery <ArrowRight size={16} aria-hidden="true" /></span>
            </div>
          </button>
        ))}
      </div>
      <p className="installation-note">A selection of my hands-on experience, grouped by work type. Photographs include preparation, installation in progress, and mounted equipment.</p>
      <dialog ref={dialogRef} className="detail-dialog installation-dialog" aria-labelledby="installation-title" onCancel={() => setSelected(null)} onClose={() => setSelected(null)} onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.target === event.currentTarget && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) setSelected(null);
      }} onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          changeSlide(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
        {selected && photo && <div className="dialog-content">
          <button className="dialog-close" aria-label="Close installation gallery" onClick={() => setSelected(null)} autoFocus><X size={20} /></button>
          <p className="eyebrow">INSTALLATION PHOTOGRAPHS</p>
          <h2 id="installation-title">{selected.title}</h2>
          <p className="installation-detail">{selected.detail}</p>
          <figure className="installation-photo">
            <img src={installationAsset(selected, photo)} alt={photo.caption} decoding="async" />
            <figcaption aria-live="polite"><span>{photo.stage}</span>{photo.caption}</figcaption>
          </figure>
          <div className="gallery-controls">
            <button aria-label="Previous installation photo" onClick={() => changeSlide(-1)}><ArrowLeft size={18} /></button>
            <span aria-live="polite">{slide + 1} / {selected.photos.length}</span>
            <button aria-label="Next installation photo" onClick={() => changeSlide(1)}><ArrowRight size={18} /></button>
          </div>
          <div className="installation-thumbnails" role="group" aria-label="Choose installation photograph">
            {selected.photos.map((item, index) => <button key={item.file} aria-label={`View photo ${index + 1}: ${item.caption}`} aria-pressed={slide === index} onClick={() => setSlide(index)}><img src={installationAsset(selected, item, true)} alt="" loading="lazy" decoding="async" /></button>)}
          </div>
          <a className="installation-enquiry" href={whatsappLink(`Hi Timon, I viewed your ${selected.title.toLowerCase()} gallery and would like to discuss ${selected.service.toLowerCase()}.`)} target="_blank" rel="noreferrer">Discuss a similar installation <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>}
      </dialog>
    </div>
  );
}
