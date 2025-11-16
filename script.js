let dataBarang = [];
let totalKeseluruhan = 0;
let history = [];

const db = {
  '111': { nama: 'Aqua Botol 600ml', harga: 5000 },
  '222': { nama: 'Indomie Goreng', harga: 3000 },
  '333': { nama: 'Chitato', harga: 12000 }
};

function formatRp(num){ return 'Rp ' + Number(num||0).toLocaleString(); }
function renderTabel(){
  const tbody = document.getElementById('tabel'); tbody.innerHTML='';
  dataBarang.forEach((it, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${it.nama}</td><td>${formatRp(it.harga)}</td><td>${it.jumlah}</td><td class="text-right">${formatRp(it.total)}</td><td><button class="action-btn" onclick="hapusBarang(${idx})">Hapus</button></td>`;
    tbody.appendChild(tr);
  });
  hitungTotalKeseluruhan();
}
function tambahBarang(){
  const nama = document.getElementById('nama').value.trim();
  const harga = parseInt(document.getElementById('harga').value||0);
  const jumlah = parseInt(document.getElementById('jumlah').value||0);
  if(!nama||!harga||!jumlah){ alert('Lengkapi data!'); return; }
  const total = harga*jumlah;
  dataBarang.push({nama,harga,jumlah,total});
  history.push({nama,harga,jumlah,total});
  document.getElementById('nama').value=''; document.getElementById('harga').value=''; document.getElementById('jumlah').value=1;
  renderTabel();
}
function hapusBarang(i){ dataBarang.splice(i,1); renderTabel(); }
function hitungTotalKeseluruhan(){
  totalKeseluruhan = dataBarang.reduce((s,it)=>s+(it.total||0),0);
  document.getElementById('subTotalText').innerText = formatRp(totalKeseluruhan);
  document.getElementById('countBarang').innerText = dataBarang.length;
  document.getElementById('estimPendapatan').innerText = formatRp(totalKeseluruhan);
  updateTotalSetelahDiskon();
}
function updateTotalSetelahDiskon(){
  const persen=parseFloat(document.getElementById('diskonPersen').value||0);
  const nominal=parseFloat(document.getElementById('diskonNominal').value||0);
  let total = totalKeseluruhan;
  if(persen) total-=(total*persen)/100;
  if(nominal) total-=nominal;
  if(total<0) total=0;
  document.getElementById('totalSetelahDiskon').innerText = formatRp(total);
  return total;
}
document.getElementById('diskonPersen').addEventListener('input',updateTotalSetelahDiskon);
document.getElementById('diskonNominal').addEventListener('input',updateTotalSetelahDiskon);
function hitungKembalian(){
  const bayar=parseFloat(document.getElementById('bayar').value||0);
  const total = updateTotalSetelahDiskon();
  if(bayar<=0){ alert('Masukkan uang pembeli!'); return; }
  if(bayar<total){ alert('Uang tidak cukup!'); return; }
  document.getElementById('kembalian').innerText = formatRp(bayar-total);
}

// Undo & Reset
function undoBarang(){ if(history.length){ dataBarang.pop(); history.pop(); renderTabel(); } }
function resetKasir(){ if(confirm('Reset semua data?')){ dataBarang=[]; history=[]; renderTabel(); } }

// Search Filter
function filterTabel(){
  const keyword = document.getElementById('searchBarang').value.toLowerCase();
  document.querySelectorAll('#tabel tr').forEach(tr=>{
    const nama = tr.cells[0].innerText.toLowerCase();
    tr.style.display = nama.includes(keyword)?'':'none';
  });
}

// Barcode Input
function scanBarcodeInput(){
  const code = document.getElementById('barcode').value.trim();
  if(!code){ alert('Masukkan barcode!'); return; }
  if(!db[code]){ alert('Barcode tidak ditemukan'); return; }
  const item=db[code]; dataBarang.push({nama:item.nama,harga:item.harga,jumlah:1,total:item.harga});
  history.push({nama:item.nama,harga:item.harga,jumlah:1,total:item.harga});
  document.getElementById('barcode').value='';
  renderTabel();
}

// Webcam Scan
function startScan(){
  const html5QrCode = new Html5Qrcode("reader");
  html5QrCode.start({facingMode:"environment"}, {fps:10, qrbox:250}, qrCodeMessage=>{
    document.getElementById('barcode').value=qrCodeMessage;
    scanBarcodeInput();
    html5QrCode.stop();
  });
}

// QR / E-Wallet Payment
function bayarQR(){ alert('Bayar via QR berhasil!'); document.getElementById('kembalian').innerText='Rp 0'; }

// Dark mode & themes
function toggleDarkMode(){ document.body.classList.toggle('dark'); }
function setTema(t){ document.body.classList.remove('theme-alfamart','theme-indomaret'); if(t==='alfamart'){ document.body.classList.add('theme-alfamart'); } if(t==='indomaret'){ document.body.classList.add('theme-indomaret'); } }

// LocalStorage & Export (optional)
function simpanStok(){ localStorage.setItem('stokBarang',JSON.stringify(dataBarang)); alert('Stok disimpan'); }
function muatStok(){ const raw = localStorage.getItem('stokBarang'); if(!raw){ alert('Belum ada data'); return; } dataBarang=JSON.parse(raw)||[]; renderTabel(); alert('Stok dimuat'); }
function exportCSV(){ let csv='Nama,Harga,Jumlah,Total\n'; dataBarang.forEach(it=>csv+=`${it.nama},${it.harga},${it.jumlah},${it.total}\n`); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='data_kasir.csv'; a.click(); }
function exportExcel(){ let table='<table><tr><th>Nama</th><th>Harga</th><th>Jumlah</th><th>Total</th></tr>'; dataBarang.forEach(it=>table+=`<tr><td>${it.nama}</td><td>${it.harga}</td><td>${it.jumlah}</td><td>${it.total}</td></tr>`); table+='</table>'; const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([table],{type:'application/vnd.ms-excel'})); a.download='data_kasir.xls'; a.click(); }

// Chart popup
function tampilChart(){
  const labels = dataBarang.map(i=>i.nama);
  const values = dataBarang.map(i=>i.total);
  const w = window.open('','_blank','width=600,height=450');
  w.document.write('<canvas id="c" width="560" height="360"></canvas>');
  setTimeout(()=>{ new w.Chart(w.document.getElementById('c').getContext('2d'), { type:'bar', data:{labels, datasets:[{label:'Total (Rp)',data:values,backgroundColor:'rgba(75,123,236,0.8)'}] }, options:{responsive:true,plugins:{legend:{display:false}}} }); },200);
}