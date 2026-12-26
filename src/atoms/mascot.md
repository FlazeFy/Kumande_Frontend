```js
<div style={{display:'flex', gap:'16px'}}>
    {['idle', 'talking', 'thinking', 'happy', 'waving'].map(pose => (
        <div key={pose} style={{width:'96px', textAlign:'center'}}><ComponentMascot pose={pose}/>{pose}</div>
    ))}
</div>
```
