import { useMemo, useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import * as ToggleGroup from '@radix-ui/react-toggle-group'
import * as Slider from '@radix-ui/react-slider'
import * as Dialog from '@radix-ui/react-dialog'
import { WINGS, ALL_UNITS, ISOMETRICS, PLAN_HOTSPOTS, img } from '../data.js'
import { LeadForm } from '../lead.jsx'

const AREA_MIN = 1200
const AREA_MAX = 1660

function Filter({ label, value, onChange, options }) {
  const id = `ff-${label.toLowerCase()}`
  return (
    <div className="filter">
      <span className="filter-label" id={id}>{label}</span>
      <ToggleGroup.Root type="single" className="toggle-group" value={value} onValueChange={(v) => onChange(v || 'all')} aria-labelledby={id}>
        {options.map(([v, text]) => <ToggleGroup.Item key={v} value={v} className="toggle-item">{text}</ToggleGroup.Item>)}
      </ToggleGroup.Root>
    </div>
  )
}

export default function UnitFinder() {
  const [type, setType] = useState('all')
  const [facing, setFacing] = useState('all')
  const [area, setArea] = useState([AREA_MIN, AREA_MAX])
  const [tab, setTab] = useState(WINGS[0].id)
  const [selected, setSelected] = useState(null)

  const filtering = type !== 'all' || facing !== 'all' || area[0] > AREA_MIN || area[1] < AREA_MAX
  const match = useMemo(() => {
    const set = new Set(ALL_UNITS.filter((u) =>
      (type === 'all' || u.type === type) && (facing === 'all' || u.facing === facing) &&
      u.area >= area[0] && u.area <= area[1]).map((u) => u.no))
    return set
  }, [type, facing, area])
  const countIn = (wingId) => ALL_UNITS.filter((u) => u.wing === wingId && match.has(u.no)).length
  const reset = () => { setType('all'); setFacing('all'); setArea([AREA_MIN, AREA_MAX]) }

  const unit = selected ? ALL_UNITS.find((u) => u.no === selected) : null
  const iso = unit && ISOMETRICS.find((i) => i.title === `Unit ${Number(unit.no)}`)

  return (
    <section className="section plans" id="floor-plans">
      <div className="wrap">
        <header className="section-head">
          <h2 data-split>Find your home</h2>
          <svg className="ornament" viewBox="0 0 220 18" aria-hidden="true"><path d="M0 9h86M134 9h86" /><path className="fill" d="M110 2c-3 4-3 10 0 14 3-4 3-10 0-14zM110 9c-6-5-14-5-20 0 6 3 14 3 20 0zM110 9c6-5 14-5 20 0-6 3-14 3-20 0z" /></svg>
          <p>Three wings, 25 homes on each typical floor. Filter by size and facing and the matching homes light up on the plans. Select a home for its details and price.</p>
        </header>

        <div className="finder-filters">
          <Filter label="Type" value={type} onChange={setType} options={[['all', 'All'], ['2 BHK', '2 BHK'], ['3 BHK', '3 BHK']]} />
          <Filter label="Facing" value={facing} onChange={setFacing} options={[['all', 'All'], ['North', 'North'], ['East', 'East'], ['West', 'West']]} />
          <div className="filter filter-size">
            <span className="filter-label" id="ff-size">Size: {area[0]} – {area[1]} sq.ft</span>
            <Slider.Root className="slider" min={AREA_MIN} max={AREA_MAX} step={5} minStepsBetweenThumbs={2} value={area} onValueChange={setArea} aria-labelledby="ff-size">
              <Slider.Track className="slider-track"><Slider.Range className="slider-range" /></Slider.Track>
              <Slider.Thumb className="slider-thumb" aria-label="Minimum size" />
              <Slider.Thumb className="slider-thumb" aria-label="Maximum size" />
            </Slider.Root>
          </div>
          <p className="finder-count" aria-live="polite">
            {match.size === 0 ? 'No home matches. Widen the size range or clear a filter.' : `${match.size} of 25 homes per floor match`}
            {filtering && <button type="button" className="link-btn" onClick={reset}>Clear filters</button>}
          </p>
        </div>

        <Tabs.Root value={tab} onValueChange={setTab} className="tabs">
          <Tabs.List className="tabs-list" aria-label="Floor plan views">
            {WINGS.map((w) => (
              <Tabs.Trigger key={w.id} value={w.id} className="tab">
                {w.label}{filtering && <span className="tab-count">{countIn(w.id)}</span>}
              </Tabs.Trigger>
            ))}
            <Tabs.Trigger value="iso" className="tab">Isometric views</Tabs.Trigger>
            <Tabs.Trigger value="parking" className="tab">Car parking</Tabs.Trigger>
          </Tabs.List>

          {WINGS.map((w) => (
            <Tabs.Content key={w.id} value={w.id} className="plan-panel">
              <div className="plan-map">
                <img className="plan-img" src={img(w.image)} alt={`${w.label} typical floor plan`} loading="lazy" />
                {Object.entries(PLAN_HOTSPOTS[w.id]).map(([no, [l, t, wd, ht]]) => {
                  const u = ALL_UNITS.find((x) => x.no === no)
                  const on = match.has(no)
                  return (
                    <button
                      key={no} type="button"
                      className={`hotspot ${on ? 'on' : 'off'} ${filtering && on ? 'hit' : ''}`}
                      style={{ left: `${l}%`, top: `${t}%`, width: `${wd}%`, height: `${ht}%` }}
                      onClick={() => setSelected(no)}
                      aria-label={`Unit ${no}, ${u.type}, ${u.area} sq.ft, ${u.facing} facing`}
                    >
                      <span>{no}</span>
                    </button>
                  )
                })}
              </div>
              <div className="unit-table-wrap">
                <table className="unit-table">
                  <caption>{w.label} units</caption>
                  <thead><tr><th scope="col">Unit</th><th scope="col">Type</th><th scope="col">Area (sq.ft)</th><th scope="col">Facing</th></tr></thead>
                  <tbody>
                    {w.units.map((u) => (
                      <tr key={u.no} className={`${u.type === '2 BHK' ? 'two' : ''} ${match.has(u.no) ? '' : 'dim'}`}>
                        <td><button type="button" className="row-btn" onClick={() => setSelected(u.no)}>{u.no}</button></td>
                        <td>{u.type}</td><td>{u.area}</td><td>{u.facing}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Tabs.Content>
          ))}

          <Tabs.Content value="iso">
              <div className="iso-grid">
                {ISOMETRICS.map((i) => (
                  <figure key={i.src}>
                    <img src={img(i.src)} alt={`${i.title} isometric view`} loading="lazy" />
                    <figcaption><strong>{i.title}</strong> {i.detail}</figcaption>
                  </figure>
                ))}
              </div>
          </Tabs.Content>

          <Tabs.Content value="parking" className="parking-panel">
            <img src={img('car-parking-plan.webp')} alt="Basement car parking plan" loading="lazy" />
            <div>
              <h3>Car parking plan</h3>
              <p>Spacious covered car parking with wide driveways and a single entry and exit ramp from the north road.</p>
            </div>
          </Tabs.Content>
        </Tabs.Root>
      </div>

      <Dialog.Root open={!!unit} onOpenChange={(o) => { if (!o) setSelected(null) }}>
        <Dialog.Portal>
          <Dialog.Overlay className="modal-overlay" />
          <Dialog.Content className="modal unit-modal">
            {unit && (
              <div className="unit-inner">
                <Dialog.Close className="modal-close" aria-label="Close">×</Dialog.Close>
                <div className="unit-info">
                  <Dialog.Title className="modal-title">Unit {unit.no}</Dialog.Title>
                  <Dialog.Description className="modal-text">
                    {unit.type} home in {unit.wingLabel}. The same layout repeats on every typical floor.
                  </Dialog.Description>
                  <dl className="unit-facts">
                    <div><dt>Type</dt><dd>{unit.type}</dd></div>
                    <div><dt>Area</dt><dd>{unit.area} sq.ft</dd></div>
                    <div><dt>Facing</dt><dd>{unit.facing}</dd></div>
                    <div><dt>Wing</dt><dd>{unit.wingLabel}</dd></div>
                  </dl>
                  {iso && <img className="unit-iso" src={img(iso.src)} alt={`Isometric plan of unit ${unit.no}`} />}
                </div>
                <div className="unit-form">
                  <h3>Get the price for unit {unit.no}</h3>
                  <LeadForm
                    key={unit.no}
                    source="unit"
                    button="Get price and availability"
                    context={`Interested in Unit ${unit.no} (${unit.type}, ${unit.area} sq.ft, ${unit.facing} facing, ${unit.wingLabel})`}
                    defaultConfig={unit.type === '2 BHK' ? '2 BHK (1205 – 1240 sq.ft)' : '3 BHK (1475 – 1655 sq.ft)'}
                  />
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}
