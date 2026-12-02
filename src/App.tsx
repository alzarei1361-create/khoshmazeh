import React, { useEffect, useMemo, useState } from "react";

type Material = {
  id: string;
  name: string;
  price: number;
};

type FormulaItem = {
  materialId: string;
  grams: number;
};

type Product = {
  id: string;
  name: string;
  formula: FormulaItem[];
  overhead: number;
  profit: number;
};

const uid = () => Math.random().toString(36).slice(2, 11);

const money = (n: number) =>
  Math.round(n || 0).toLocaleString("fa-IR");

const readData = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const card: React.CSSProperties = {
  background: "#ffffff",
  borderRadius: 18,
  padding: 18,
  marginBottom: 15,
  boxShadow: "0 3px 14px #4b24300c",
  border: "1px solid #f0e8e4"
};

export default function App() {
  const [materials, setMaterials] = useState<Material[]>(() =>
    readData("khoshmazeh_materials", [])
  );

  const [products, setProducts] = useState<Product[]>(() =>
    readData("khoshmazeh_products", [])
  );

  const [tab, setTab] = useState("home");
  const [selected, setSelected] = useState("");

  const [materialName, setMaterialName] = useState("");
  const [materialPrice, setMaterialPrice] = useState("");
  const [productName, setProductName] = useState("");

  const [showMaterialForm, setShowMaterialForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      "khoshmazeh_materials",
      JSON.stringify(materials)
    );
  }, [materials]);

  useEffect(() => {
    localStorage.setItem(
      "khoshmazeh_products",
      JSON.stringify(products)
    );
  }, [products]);

  const currentProduct = products.find(p => p.id === selected);

  // اصلاح رنگ نوشته‌های کادرها
  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: 13,
    borderRadius: 11,
    border: "1px solid #d8c8c0",
    fontSize: 15,
    boxSizing: "border-box",
    backgroundColor: "#ffffff",
    color: "#222222",
    WebkitTextFillColor: "#222222",
    caretColor: "#792d40",
    fontFamily: "Tahoma, Arial, sans-serif",
    colorScheme: "light",
    outlineColor: "#792d40"
  };

  const buttonStyle: React.CSSProperties = {
    border: "none",
    borderRadius: 11,
    padding: "12px 16px",
    background: "#792d40",
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "Tahoma"
  };

  const updateProduct = (updated: Product) => {
    setProducts(old =>
      old.map(p => p.id === updated.id ? updated : p)
    );
  };

  const addMaterial = () => {
    if (
      !materialName.trim() ||
      !materialPrice ||
      Number(materialPrice) < 0
    ) {
      alert("نام و قیمت معتبر وارد کنید");
      return;
    }

    setMaterials(old => [
      ...old,
      {
        id: uid(),
        name: materialName.trim(),
        price: Number(materialPrice)
      }
    ]);

    setMaterialName("");
    setMaterialPrice("");
    setShowMaterialForm(false);
  };

  const deleteMaterial = (id: string) => {
    if (!confirm("این ماده اولیه حذف شود؟")) return;

    setMaterials(old => old.filter(m => m.id !== id));

    setProducts(old =>
      old.map(p => ({
        ...p,
        formula: p.formula.filter(
          f => f.materialId !== id
        )
      }))
    );
  };

  const editMaterial = (m: Material) => {
    const name = prompt("نام ماده اولیه:", m.name);
    if (name === null) return;

    const price = prompt(
      "قیمت هر کیلو:",
      String(m.price)
    );

    if (price === null) return;

    if (
      !name.trim() ||
      Number(price) < 0 ||
      price.trim() === "" ||
      !Number.isFinite(Number(price))
    ) {
      alert("اطلاعات واردشده معتبر نیست");
      return;
    }

    setMaterials(old =>
      old.map(x =>
        x.id === m.id
          ? {
              ...x,
              name: name.trim(),
              price: Number(price)
            }
          : x
      )
    );
  };

  const addProduct = () => {
    if (!productName.trim()) {
      alert("نام محصول را وارد کنید");
      return;
    }

    const p: Product = {
      id: uid(),
      name: productName.trim(),
      formula: [],
      overhead: 0,
      profit: 30
    };

    setProducts(old => [...old, p]);
    setSelected(p.id);
    setProductName("");
    setShowProductForm(false);
    setTab("calculate");
  };

  const deleteProduct = (id: string) => {
    if (!confirm("این محصول حذف شود؟")) return;

    setProducts(old => old.filter(p => p.id !== id));

    if (selected === id) setSelected("");
  };

  const addFormulaItem = () => {
    if (!currentProduct) return;

    const available = materials.find(
      m => !currentProduct.formula.some(
        f => f.materialId === m.id
      )
    );

    if (!available) {
      alert(
        materials.length === 0
          ? "ابتدا ماده اولیه تعریف کنید"
          : "تمام مواد اولیه در فرمول هستند"
      );
      return;
    }

    updateProduct({
      ...currentProduct,
      formula: [
        ...currentProduct.formula,
        {
          materialId: available.id,
          grams: 0
        }
      ]
    });
  };

  const updateFormula = (
    index: number,
    field: "materialId" | "grams",
    value: string
  ) => {
    if (!currentProduct) return;

    const formula = [...currentProduct.formula];

    if (field === "grams") {
      formula[index] = {
        ...formula[index],
        grams: Math.max(0, Number(value) || 0)
      };
    } else {
      const duplicate = formula.some(
        (f, i) => i !== index && f.materialId === value
      );

      if (duplicate) {
        alert("این ماده قبلاً به فرمول اضافه شده است");
        return;
      }

      formula[index] = {
        ...formula[index],
        materialId: value
      };
    }

    updateProduct({
      ...currentProduct,
      formula
    });
  };

  const removeFormulaItem = (index: number) => {
    if (!currentProduct) return;

    updateProduct({
      ...currentProduct,
      formula: currentProduct.formula.filter(
        (_, i) => i !== index
      )
    });
  };

  const calculations = useMemo(() => {
    if (!currentProduct) {
      return {
        materialCost: 0,
        total: 0,
        profitAmount: 0,
        finalPrice: 0
      };
    }

    const materialCost = currentProduct.formula.reduce(
      (sum, item) => {
        const material = materials.find(
          m => m.id === item.materialId
        );

        return sum + (
          material
            ? material.price * item.grams / 1000
            : 0
        );
      },
      0
    );

    const total = materialCost + currentProduct.overhead;

    const profitAmount =
      total * currentProduct.profit / 100;

    return {
      materialCost,
      total,
      profitAmount,
      finalPrice: total + profitAmount
    };
  }, [currentProduct, materials]);

  const exportBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ materials, products }, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "khoshmazeh-backup.json";
    a.click();

    URL.revokeObjectURL(url);
  };

  const importBackup = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));

        if (
          !Array.isArray(data.materials) ||
          !Array.isArray(data.products)
        ) {
          throw new Error("invalid");
        }

        setMaterials(data.materials);
        setProducts(data.products);
        setSelected("");

        alert("اطلاعات بازیابی شد");
      } catch {
        alert("فایل پشتیبان معتبر نیست");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  };

  const goCalculate = (id?: string) => {
    if (id) setSelected(id);
    setTab("calculate");
  };

  const navItems = [
    { id: "home", icon: "⌂", title: "خانه" },
    { id: "calculate", icon: "◎", title: "محاسبه قیمت" },
    { id: "materials", icon: "▤", title: "مواد اولیه" },
    { id: "products", icon: "▣", title: "محصولات" }
  ];

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        background: "#f7f2ef",
        color: "#392c2d",
        fontFamily: "Tahoma, Arial, sans-serif",
        paddingBottom: 90
      }}
    >
      {/* تنظیم عمومی رنگ ورودی‌ها */}
      <style>
        {`
          input,
          textarea,
          select {
            color: #222222 !important;
            -webkit-text-fill-color: #222222 !important;
            background-color: #ffffff !important;
            color-scheme: light;
            font-family: Tahoma, Arial, sans-serif !important;
          }

          input::placeholder,
          textarea::placeholder {
            color: #999999 !important;
            -webkit-text-fill-color: #999999 !important;
            opacity: 1;
          }

          input:-webkit-autofill,
          input:-webkit-autofill:hover,
          input:-webkit-autofill:focus {
            -webkit-text-fill-color: #222222 !important;
            box-shadow: 0 0 0 1000px #ffffff inset !important;
          }

          select option {
            color: #222222 !important;
            background: #ffffff !important;
          }
        `}
      </style>

      {/* سربرگ */}
      <header
        style={{
          background: "#792d40",
          color: "white",
          padding: "25px 20px 30px",
          borderRadius: "0 0 28px 28px"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <div>
            <div style={{ fontSize: 29, fontWeight: "bold" }}>
              خوشمزه
            </div>

            <div style={{ fontSize: 12, marginTop: 7, opacity: 0.85 }}>
              مدیریت و قیمت‌گذاری محصولات
            </div>
          </div>

          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: "#ffffff20",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: 30
            }}
          >
            ✦
          </div>
        </div>

        <div
          style={{
            marginTop: 22,
            fontSize: 13,
            opacity: 0.9
          }}
        >
          به سامانه مدیریت خوشمزه خوش آمدید
        </div>
      </header>

      <main
        style={{
          maxWidth: 650,
          margin: "auto",
          padding: "18px 15px"
        }}
      >
        {/* صفحه اصلی */}
        {tab === "home" && (
          <>
            <h3 style={{ margin: "5px 0 15px" }}>
              داشبورد مدیریت
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12
              }}
            >
              <div style={{ ...card, marginBottom: 0 }}>
                <div style={{ fontSize: 27 }}>▤</div>

                <div style={{ color: "#8c7775", fontSize: 12 }}>
                  مواد اولیه
                </div>

                <div
                  style={{
                    fontSize: 27,
                    fontWeight: "bold",
                    color: "#792d40",
                    marginTop: 7
                  }}
                >
                  {money(materials.length)}
                </div>
              </div>

              <div style={{ ...card, marginBottom: 0 }}>
                <div style={{ fontSize: 27 }}>▣</div>

                <div style={{ color: "#8c7775", fontSize: 12 }}>
                  محصولات
                </div>

                <div
                  style={{
                    fontSize: 27,
                    fontWeight: "bold",
                    color: "#792d40",
                    marginTop: 7
                  }}
                >
                  {money(products.length)}
                </div>
              </div>
            </div>

            <div
              onClick={() => setTab("calculate")}
              style={{
                background: "#792d40",
                color: "white",
                borderRadius: 20,
                padding: 22,
                marginTop: 18,
                cursor: "pointer"
              }}
            >
              <div style={{ fontSize: 28 }}>◎</div>

              <h3 style={{ margin: "10px 0" }}>
                محاسبه قیمت محصول
              </h3>

              <div style={{ fontSize: 13, opacity: 0.85 }}>
                محاسبه بهای تمام‌شده و قیمت فروش
              </div>

              <div
                style={{
                  marginTop: 17,
                  background: "#ffffff20",
                  padding: 11,
                  borderRadius: 10,
                  textAlign: "center",
                  fontWeight: "bold"
                }}
              >
                ورود به بخش محاسبات ←
              </div>
            </div>

            <h3 style={{ marginTop: 25 }}>
              دسترسی سریع
            </h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12
              }}
            >
              <button
                onClick={() => setTab("materials")}
                style={{
                  ...card,
                  marginBottom: 0,
                  textAlign: "right",
                  cursor: "pointer",
                  fontFamily: "Tahoma",
                  color: "#392c2d"
                }}
              >
                <div style={{ fontSize: 25 }}>＋</div>
                <strong>مواد اولیه</strong>
                <div style={{ fontSize: 11, color: "#947d79", marginTop: 7 }}>
                  ثبت و ویرایش قیمت‌ها
                </div>
              </button>

              <button
                onClick={() => setTab("products")}
                style={{
                  ...card,
                  marginBottom: 0,
                  textAlign: "right",
                  cursor: "pointer",
                  fontFamily: "Tahoma",
                  color: "#392c2d"
                }}
              >
                <div style={{ fontSize: 25 }}>▣</div>
                <strong>محصولات</strong>
                <div style={{ fontSize: 11, color: "#947d79", marginTop: 7 }}>
                  تعریف و مدیریت محصولات
                </div>
              </button>
            </div>

            <h3 style={{ marginTop: 25 }}>
              محصولات ثبت‌شده
            </h3>

            {products.length === 0 && (
              <div style={{ ...card, textAlign: "center", color: "#947d79" }}>
                هنوز محصولی ثبت نشده است.
              </div>
            )}

            {products.slice(-4).reverse().map(p => (
              <div
                key={p.id}
                style={{
                  ...card,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                <div>
                  <strong>{p.name}</strong>

                  <div style={{ fontSize: 12, color: "#947d79", marginTop: 6 }}>
                    {money(p.formula.length)} ماده در فرمول
                  </div>
                </div>

                <button
                  style={buttonStyle}
                  onClick={() => goCalculate(p.id)}
                >
                  محاسبه
                </button>
              </div>
            ))}

            <section style={{ ...card, marginTop: 22 }}>
              <strong>مدیریت اطلاعات</strong>

              <p style={{ fontSize: 12, color: "#947d79" }}>
                از اطلاعات خود نسخه پشتیبان تهیه کنید.
              </p>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  style={{ ...buttonStyle, flex: 1 }}
                  onClick={exportBackup}
                >
                  دریافت پشتیبان
                </button>

                <label
                  style={{
                    ...buttonStyle,
                    flex: 1,
                    textAlign: "center"
                  }}
                >
                  بازیابی اطلاعات

                  <input
                    type="file"
                    accept=".json,application/json"
                    style={{ display: "none" }}
                    onChange={importBackup}
                  />
                </label>
              </div>
            </section>
          </>
        )}

        {/* مواد اولیه */}
        {tab === "materials" && (
          <>
            <h3>مدیریت مواد اولیه</h3>

            <section style={card}>
              <button
                style={{ ...buttonStyle, width: "100%" }}
                onClick={() => setShowMaterialForm(!showMaterialForm)}
              >
                ＋ افزودن ماده اولیه
              </button>

              {showMaterialForm && (
                <div style={{ marginTop: 17 }}>
                  <input
                    style={inputStyle}
                    placeholder="نام ماده اولیه"
                    value={materialName}
                    onChange={e => setMaterialName(e.target.value)}
                  />

                  <div style={{ height: 10 }} />

                  <input
                    style={inputStyle}
                    type="number"
                    placeholder="قیمت هر کیلو (تومان)"
                    value={materialPrice}
                    onChange={e => setMaterialPrice(e.target.value)}
                  />

                  <div style={{ height: 12 }} />

                  <button
                    style={{ ...buttonStyle, width: "100%" }}
                    onClick={addMaterial}
                  >
                    ثبت ماده اولیه
                  </button>
                </div>
              )}
            </section>

            <h4>فهرست مواد اولیه ({money(materials.length)})</h4>

            {materials.map(m => (
              <section key={m.id} style={card}>
                <strong>{m.name}</strong>

                <div style={{ margin: "9px 0", color: "#792d40" }}>
                  {money(m.price)} تومان / کیلو
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    style={{
                      ...buttonStyle,
                      flex: 1,
                      background: "#eee4df",
                      color: "#792d40"
                    }}
                    onClick={() => editMaterial(m)}
                  >
                    ویرایش
                  </button>

                  <button
                    style={{
                      ...buttonStyle,
                      flex: 1,
                      background: "#a83b43"
                    }}
                    onClick={() => deleteMaterial(m.id)}
                  >
                    حذف
                  </button>
                </div>
              </section>
            ))}
          </>
        )}

        {/* محصولات */}
        {tab === "products" && (
          <>
            <h3>مدیریت محصولات</h3>

            <section style={card}>
              <button
                style={{ ...buttonStyle, width: "100%" }}
                onClick={() => setShowProductForm(!showProductForm)}
              >
                ＋ افزودن محصول جدید
              </button>

              {showProductForm && (
                <div style={{ marginTop: 15 }}>
                  <input
                    style={inputStyle}
                    placeholder="نام محصول"
                    value={productName}
                    onChange={e => setProductName(e.target.value)}
                  />

                  <div style={{ height: 12 }} />

                  <button
                    style={{ ...buttonStyle, width: "100%" }}
                    onClick={addProduct}
                  >
                    ثبت محصول
                  </button>
                </div>
              )}
            </section>

            {products.map(p => (
              <section key={p.id} style={card}>
                <strong>{p.name}</strong>

                <div style={{ fontSize: 12, color: "#947d79", margin: "8px 0" }}>
                  تعداد مواد فرمول: {money(p.formula.length)}
                </div>

                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    style={{ ...buttonStyle, flex: 1 }}
                    onClick={() => goCalculate(p.id)}
                  >
                    ویرایش فرمول
                  </button>

                  <button
                    style={{
                      ...buttonStyle,
                      background: "#a83b43"
                    }}
                    onClick={() => deleteProduct(p.id)}
                  >
                    حذف
                  </button>
                </div>
              </section>
            ))}
          </>
        )}

        {/* محاسبه قیمت */}
        {tab === "calculate" && (
          <>
            <h3>محاسبه قیمت محصول</h3>

            <section style={card}>
              <label>انتخاب محصول</label>

              <select
                style={{ ...inputStyle, marginTop: 9 }}
                value={selected}
                onChange={e => setSelected(e.target.value)}
              >
                <option value="">انتخاب محصول...</option>

                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </section>

            {!currentProduct && (
              <section style={{ ...card, textAlign: "center" }}>
                ابتدا یک محصول انتخاب کنید.
              </section>
            )}

            {currentProduct && (
              <>
                <section style={card}>
                  <h3>{currentProduct.name}</h3>

                  {currentProduct.formula.map((item, index) => {
                    const material = materials.find(
                      m => m.id === item.materialId
                    );

                    return (
                      <div
                        key={index}
                        style={{
                          background: "#faf5f2",
                          borderRadius: 12,
                          padding: 12,
                          marginBottom: 12
                        }}
                      >
                        <select
                          style={inputStyle}
                          value={item.materialId}
                          onChange={e =>
                            updateFormula(index, "materialId", e.target.value)
                          }
                        >
                          {materials.map(m => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>

                        <div style={{ height: 9 }} />

                        <input
                          style={inputStyle}
                          type="number"
                          min="0"
                          placeholder="مقدار مصرف (گرم)"
                          value={item.grams || ""}
                          onChange={e =>
                            updateFormula(index, "grams", e.target.value)
                          }
                        />

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginTop: 10,
                            alignItems: "center"
                          }}
                        >
                          <small>
                            هزینه: {money(
                              material
                                ? material.price * item.grams / 1000
                                : 0
                            )} تومان
                          </small>

                          <button
                            onClick={() => removeFormulaItem(index)}
                            style={{
                              border: "none",
                              background: "transparent",
                              color: "#a83b43"
                            }}
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    style={{ ...buttonStyle, width: "100%" }}
                    onClick={addFormulaItem}
                  >
                    ＋ افزودن ماده به فرمول
                  </button>
                </section>

                <section style={card}>
                  <h3>هزینه و سود</h3>

                  <label>هزینه بالاسری (تومان)</label>

                  <input
                    style={{ ...inputStyle, marginTop: 9 }}
                    type="number"
                    min="0"
                    value={currentProduct.overhead || ""}
                    onChange={e =>
                      updateProduct({
                        ...currentProduct,
                        overhead: Math.max(0, Number(e.target.value) || 0)
                      })
                    }
                  />

                  <div style={{ height: 15 }} />

                  <label>درصد سود</label>

                  <select
                    style={{ ...inputStyle, marginTop: 9 }}
                    value={currentProduct.profit}
                    onChange={e =>
                      updateProduct({
                        ...currentProduct,
                        profit: Number(e.target.value)
                      })
                    }
                  >
                    {[30, 50, 75, 100].map(n => (
                      <option key={n} value={n}>
                        {n} درصد
                      </option>
                    ))}
                  </select>
                </section>

                <section
                  style={{
                    ...card,
                    background: "#792d40",
                    color: "white"
                  }}
                >
                  <h3>نتیجه محاسبات</h3>

                  {[
                    ["هزینه مواد اولیه", calculations.materialCost],
                    ["هزینه بالاسری", currentProduct.overhead],
                    ["بهای تمام‌شده", calculations.total],
                    ["مبلغ سود", calculations.profitAmount]
                  ].map(([label, value]) => (
                    <div
                      key={String(label)}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "12px 0",
                        borderBottom: "1px solid #ffffff30"
                      }}
                    >
                      <span>{label}</span>
                      <strong>{money(Number(value))} تومان</strong>
                    </div>
                  ))}

                  <div style={{ textAlign: "center", padding: 20 }}>
                    <div>قیمت نهایی فروش</div>

                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: "bold",
                        marginTop: 12
                      }}
                    >
                      {money(calculations.finalPrice)}
                    </div>

                    <div style={{ fontSize: 12, marginTop: 5 }}>
                      تومان
                    </div>
                  </div>
                </section>
              </>
            )}
          </>
        )}
      </main>

      {/* منوی پایین صفحه */}
      <nav
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#fff",
          boxShadow: "0 -3px 15px #0000000c",
          display: "flex",
          justifyContent: "space-around",
          padding: "10px 3px",
          zIndex: 100,
          borderRadius: "18px 18px 0 0"
        }}
      >
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            style={{
              border: "none",
              background: "transparent",
              color: tab === item.id ? "#792d40" : "#a99996",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              fontFamily: "Tahoma",
              fontWeight: tab === item.id ? "bold" : "normal",
              fontSize: 11,
              cursor: "pointer",
              flex: 1
            }}
          >
            <span style={{ fontSize: 23 }}>
              {item.icon}
            </span>

            {item.title}
          </button>
        ))}
      </nav>
    </div>
  );
}