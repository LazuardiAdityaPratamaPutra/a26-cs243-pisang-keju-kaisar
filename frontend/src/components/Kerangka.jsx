export function Balok({ className = '', style }) {
  return (
    <div aria-hidden="true" className={`kerangka ${className}`} style={style} />
  );
}

function Pembungkus({ children, className = '' }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Memuat</span>
      {children}
    </div>
  );
}

export function KerangkaCatat() {
  return (
    <Pembungkus className="space-y-8">
      <div className="kartu-hp flex flex-col gap-6 p-4 pb-5 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8 lg:p-0 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div className="panel-desktop">
            <Balok className="mb-3 h-4 w-14 lg:mb-4" />
            <div className="grid grid-cols-2 gap-2.5 lg:gap-3 xl:grid-cols-3">
              {Array.from({ length: 9 }, (_, i) => (
                <Balok
                  key={i}
                  className={`h-[72px] rounded-2xl lg:h-[84px] lg:rounded-[14px] ${i === 8 ? 'max-xl:hidden' : ''}`}
                />
              ))}
            </div>
          </div>

          <div className="panel-desktop contents lg:flex lg:flex-col lg:gap-6">
            <div>
              <Balok className="mb-3 h-4 w-36 lg:mb-4" />
              <div className="flex flex-wrap gap-2.5">
                {['w-32', 'w-24', 'w-20', 'w-24', 'w-20'].map((w, i) => (
                  <Balok key={i} className={`h-11 rounded-full ${w}`} />
                ))}
              </div>
            </div>

            <div className="contents lg:flex lg:flex-wrap lg:items-end lg:justify-between lg:gap-x-6 lg:gap-y-4 lg:border-t lg:border-[#ece6cc] lg:pt-6">
              <div>
                <Balok className="mb-3 h-4 w-16" />
                <Balok className="h-11 w-44 rounded-xl" />
              </div>
              <Balok className="h-11 w-full rounded-xl lg:h-12 lg:w-48" />
            </div>
          </div>
        </div>

        <div className="panel-desktop contents lg:sticky lg:top-8 lg:flex lg:flex-col lg:gap-5">
          <div className="hidden lg:block">
            <Balok className="mb-3 h-4 w-20" />
            <Balok className="h-28 rounded-xl" />
          </div>
          <div className="space-y-4 lg:border-t lg:border-[#ece6cc] lg:pt-5">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-2">
                <Balok className="h-4 w-14" />
                <Balok className="h-3 w-24" />
              </div>
              <Balok className="h-9 w-36" />
            </div>
            <Balok className="h-[52px] w-full rounded-xl" />
          </div>
        </div>
      </div>

      <div className="struk-bungkus">
        <div className="struk px-5 py-6 lg:px-7 lg:py-7">
          <div className="flex flex-col items-center gap-2 lg:items-start">
            <Balok className="h-6 w-44" />
            <Balok className="h-3.5 w-36" />
          </div>
          <div className="garis my-4" />
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-2">
              <Balok className="h-4 w-28" />
              <Balok className="h-3 w-20" />
            </div>
            <Balok className="h-8 w-28" />
          </div>
          <div className="garis my-4" />
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <div className="space-y-2">
                  <Balok className="h-4 w-40" />
                  <Balok className="h-3 w-24" />
                </div>
                <Balok className="h-5 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Pembungkus>
  );
}

export function KerangkaTutupHari() {
  return (
    <Pembungkus className="space-y-8 lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="struk-bungkus">
        <div className="struk px-5 py-6 lg:px-8 lg:py-8">
          <div className="flex flex-col items-center gap-2 lg:items-start">
            <Balok className="h-6 w-40" />
            <Balok className="h-3.5 w-36" />
          </div>
          <div className="garis my-4" />
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <Balok className="h-4 w-44" />
                <Balok className="h-4 w-20" />
              </div>
            ))}
          </div>
          <div className="garis my-4" />
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-2">
              <Balok className="h-4 w-24" />
              <Balok className="h-3 w-20" />
            </div>
            <Balok className="h-10 w-40" />
          </div>
        </div>
      </div>

      <div className="nampan space-y-5 p-4 pb-5 lg:p-6">
        <div>
          <Balok className="mb-2.5 h-4 w-40" />
          <Balok className="h-14 w-full rounded-xl" />
        </div>
        <Balok className="h-14 w-full rounded-xl" />
        <Balok className="h-[52px] w-full rounded-xl" />
      </div>
    </Pembungkus>
  );
}

export function KerangkaRingkasan() {
  return (
    <Pembungkus className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={`nampan p-4 ${i === 0 || i === 3 ? 'col-span-2 lg:col-span-1' : ''}`}
        >
          <div className="flex items-start justify-between gap-2">
            <Balok className="h-3.5 w-24" />
            <Balok className="h-9 w-9 rounded-full" />
          </div>
          <Balok className="mt-3 h-7 w-32 sm:h-8" />
          <Balok className="mt-3 h-3 w-28" />
        </div>
      ))}
    </Pembungkus>
  );
}

const TINGGI_BATANG = [
  45, 70, 55, 85, 60, 95, 75, 50, 80, 65, 58, 88, 72, 48, 92, 66, 78, 54,
];
const LEBAR_DAFTAR = [100, 82, 66, 52, 40];

export function KerangkaGrafik({ bentuk = 'batang' }) {
  if (bentuk === 'daftar') {
    return (
      <Pembungkus className="space-y-4 py-1">
        {LEBAR_DAFTAR.map((lebar, i) => (
          <div key={i}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <Balok className="h-4 w-36" />
              <Balok className="h-4 w-16" />
            </div>
            <Balok
              className="h-3 rounded-full"
              style={{ width: `${lebar}%` }}
            />
          </div>
        ))}
      </Pembungkus>
    );
  }

  return (
    <Pembungkus className="flex h-64 items-end gap-1.5 pb-7 sm:gap-2">
      {TINGGI_BATANG.map((tinggi, i) => (
        <Balok
          key={i}
          className="flex-1 rounded-t-md rounded-b-none"
          style={{ height: `${tinggi}%` }}
        />
      ))}
    </Pembungkus>
  );
}
export function KerangkaPerkiraan() {
  return (
    <Pembungkus className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <div className="min-w-0 space-y-4">
        <Balok className="h-52 rounded-[22px] lg:rounded-2xl" />
        <div className="nampan p-4">
          <Balok className="mb-4 h-5 w-32" />
          <div className="flex h-56 items-end gap-1.5 sm:gap-3">
            {[60, 95, 85, 82, 88, 90, 75].map((tinggi, i) => (
              <Balok
                key={i}
                className="flex-1 rounded-t-lg rounded-b-none"
                style={{ height: `${tinggi}%` }}
              />
            ))}
          </div>
        </div>
        <div className="nampan space-y-3 p-4">
          <Balok className="h-5 w-36" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <Balok className="h-4 w-28" />
              <Balok className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
      <div className="hidden space-y-4 lg:block">
        <Balok className="h-48 rounded-2xl" />
        <Balok className="h-32 rounded-2xl" />
      </div>
    </Pembungkus>
  );
}
