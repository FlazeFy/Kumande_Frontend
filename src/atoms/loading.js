import React from "react"

// One grey block. Width and height take any css size
const Bone = ({w = '100%', h = 14, r, className = ''}) => <i className={`bone ${className}`} style={{width: w, height: h, borderRadius: r}}/>
const Round = ({size = 46}) => <Bone w={size} h={size} r="50%"/>
const Lines = ({widths = ['38%', '86%', '64%']}) => widths.map((w, idx) => <Bone key={idx} w={w}/>)
const Chips = ({widths = [84, 68, 96]}) => <div className="bone-row">{widths.map((w, idx) => <Bone key={idx} w={w} h={26}/>)}</div>
const Head = () => (
    <div className="bone-row">
        <Round/>
        <div className="bone-fill"><Lines widths={['45%', '70%']}/></div>
    </div>
)
const repeat = (total, render) => Array.from({ length: total }, (_, idx) => <React.Fragment key={idx}>{render(idx)}</React.Fragment>)

const Consumes = () => (
    <>
        <Bone w={240} h={24} className="is-on-canvas"/>
        <div className="consume-grid">
            {repeat(10, () => <div className="bone-card bone-square"><Round size={40}/><Lines widths={['80%', '55%']}/><Bone w="65%"/></div>)}
        </div>
    </>
)
const Form = ({total}) => <div className="bone-grid is-2">{repeat(total, () => <Bone h={58} r="18px"/>)}</div>
const Table = ({rows}) => (
    <>
        <Bone h={46} r="18px"/>
        {repeat(rows, () => <div className="bone-grid is-4 bone-cells">{repeat(4, idx => <Bone w={['70%', '50%', '60%', '40%'][idx]}/>)}</div>)}
    </>
)
const Gauge = () => <div className="bone-gauge"><i className="bone"/></div>
const Donut = () => <div className="bone-donut"><i className="bone"/></div>

// The card types draw their own white cards, the rest only fill the place they are in
const types = {
    lines: <div className="bone-card"><Lines/></div>,
    stat: <div className="bone-card"><Round/><Lines widths={['40%', '55%']}/><Bone w="60%" h={28}/><Bone h={42} r="16px"/></div>,
    tile: <div className="bone-card"><Round/><Lines widths={['60%', '80%']}/><Bone w="50%" h={28}/></div>,
    spending: <div className="bone-card"><Head/><Bone h={74} r="22px"/></div>,
    gauge: <div className="bone-card"><Head/><Gauge/><Bone h={74} r="22px"/></div>,
    meals: <div className="bone-card"><Bone w="45%" h={18}/><div className="bone-grid is-7">{repeat(7, () => <Bone h={64} r="18px"/>)}</div>{repeat(3, () => <Bone h={58} r="20px"/>)}</div>,
    donut: <div className="bone-card"><Bone w="60%" h={18}/><Donut/><Lines widths={['100%', '100%', '100%']}/></div>,
    line: <div className="bone-card"><Bone w="30%" h={18}/><div className="bone-bars">{repeat(12, idx => <Bone h={`${[40, 65, 50, 80, 60, 90, 70, 45, 75, 55, 85, 62][idx]}%`} r="10px 10px 4px 4px"/>)}</div></div>,
    history: <><div className="bone-card"><div className="bone-grid is-4">{repeat(4, () => <Bone h={58} r="18px"/>)}</div><div className="bone-grid is-2">{repeat(2, () => <Bone h={84} r="18px"/>)}</div></div><Consumes/></>,
    consumes: <Consumes/>,
    detail: <div className="bone-card"><div className="bone-grid is-2 is-cards"><div className="bone-stack"><Lines widths={['30%', '80%', '25%']}/><Chips/><Bone w="20%"/><Chips/></div><Bone h={280} r="22px"/></div><Table rows={2}/></div>,
    consume_detail: <div className="consume-page"><div className="consume-main"><div className="bone-card"><Head/><div className="consume-stats">{repeat(4, () => <Bone h={62} r="18px"/>)}</div><Lines widths={['80%', '45%']}/><Chips/></div><div className="consume-pair">{repeat(2, () => <div className="bone-card"><Bone w="40%" h={18}/><Bone h={58} r="18px"/></div>)}</div></div><div className="consume-side"><div className="bone-card"><Bone w="50%" h={18}/><Bone h={150} r="20px"/></div></div></div>,
    budgets: <div className="budget-grid">{repeat(6, () => <div className="budget-box"><span className="donut"><Bone w={92} h={92} r="50%"/></span><div className="budget-info"><Lines widths={['45%', '70%', '85%']}/></div></div>)}</div>,
    lists: <div className="list-grid">{repeat(6, () => <div className="bone-card"><Lines widths={['50%', '75%']}/><div className="bone-row"><Round size={104}/><div className="bone-fill"><Lines widths={['100%', '100%', '100%']}/></div></div><Chips/></div>)}</div>,
    list_detail: <div className="list-detail"><div className="bone-card"><Bone w="30%" h={18}/>{repeat(4, () => <Bone h={58} r="18px"/>)}</div><div className="bone-card"><Bone w="45%" h={18}/><Bone h={58} r="18px"/><Bone h={110} r="18px"/><Bone h={46}/></div></div>,
    table: <div className="bone-card"><Bone w="25%" h={18}/><Table rows={6}/></div>,
    calendar: <div className="bone-card"><Bone w="25%" h={18}/><div className="bone-grid is-7">{repeat(28, () => <Bone h={64} r="14px"/>)}</div></div>,
    form: <div className="bone-card"><Bone w="25%" h={18}/><Form total={8}/><Chips widths={[80, 96, 110, 74]}/><Bone w={180} h={46}/></div>,
    profile: <><div className="bone-card"><div className="bone-row"><Round size={96}/><div className="bone-fill"><Lines widths={['35%', '20%', '60%']}/></div></div></div><div className="bone-card"><Bone w="30%" h={18}/>{repeat(3, () => <Bone h={58} r="18px"/>)}<Bone h={46}/></div></>,
    profile_summary: <div className="bone-card"><Bone w="40%" h={18}/><div className="bone-row"><Round size={84}/><div className="bone-fill"><Lines widths={['100%', '100%', '100%']}/></div></div></div>,
    summary: <div className="bone-card is-center"><Round size={96}/><Bone w="50%" h={20}/><Bone h={62} r="22px"/></div>,
    photos: <div className="gallery-grid">{repeat(4, () => <Bone h={120} r="18px"/>)}</div>,
    vitals: <><Bone w={180} h={20}/><div className="bone-grid is-5">{repeat(5, () => <div className="bone-tint"><Bone w="60%" h={18}/><Gauge/><Bone w="80%"/></div>)}</div><Table rows={4}/></>,
    reminders: <><Bone w={160} h={20}/><div className="bone-grid is-2 is-cards">{repeat(4, () => <div className="bone-tint"><Head/><Chips/></div>)}</div></>,
    map: <Bone h="calc(100vh - 150px)" r="var(--roundedCard)" className="is-on-canvas"/>,
    haid: <div className="haid-stack"><div className="bone-card"><Lines widths={['30%', '80%']}/><Chips/><div className="bone-grid is-2">{repeat(2, () => <Bone h={150} r="20px"/>)}</div></div><div className="bone-card"><Bone w="35%" h={18}/><Bone h={90} r="20px"/></div><div className="bone-card"><Bone w="25%" h={18}/><div className="bone-grid is-7">{repeat(35, () => <Bone h={48} r="14px"/>)}</div></div></div>,
    haid_now: <div className="bone-card"><div className="bone-row"><Round size={128}/><div className="bone-fill"><Lines widths={['60%', '80%', '100%', '100%']}/></div></div><Bone h={46}/></div>,
    // Small parts, inside something that is already drawn
    modal: <><Form total={2}/><Lines/><Table rows={3}/></>,
    rows: <Table rows={4}/>,
    picks: <div className="bone-grid is-2">{repeat(4, () => <Bone h={92} r="24px"/>)}</div>,
    text: <Lines widths={['50%', '100%', '92%', '70%']}/>,
    chips: <Chips/>,
    field: <Bone h={58} r="18px"/>,
    button: <Bone w={140} h={46}/>
}

/**
 * This component renders a skeleton while the data is still being fetched
 *
 * @component
 * @example
 * ```jsx
 * <ComponentLoading/>
 * <ComponentLoading type="stat"/>
 * <ComponentLoading type="chips"/>
 * ```
 * @param {Object} props - The props object
 * @param {string} props.type - Shape of the content it stands for, default lines
 * 
 * @returns {React.Element}
 */
export default function ComponentLoading({type = 'lines'}) {
    return (
        <div className={`loading-box is-${type}`} role="status" aria-label="Loading">
            {types[type] ?? types.lines}
        </div>
    )
}
