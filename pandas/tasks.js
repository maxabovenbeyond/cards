// Pandas-тренажёр: те же данные «сеть магазинов», что и в SQL-тренажёре, и задачи с эталонными решениями.
// Решение — код на Python; ответ — переменная result или последнее выражение.

export const PRELUDE = `
import pandas as pd
import numpy as np
pd.set_option("display.max_columns", 20)
_DATA = {
    "stores": pd.read_csv("data/stores.csv", parse_dates=["opened_at"]),
    "customers": pd.read_csv("data/customers.csv", parse_dates=["registered_at"]),
    "products": pd.read_csv("data/products.csv"),
    "orders": pd.read_csv("data/orders.csv", parse_dates=["order_date"], dtype={"store_id": "Int64"}),
    "order_items": pd.read_csv("data/order_items.csv"),
    "employees": pd.read_csv("data/employees.csv", parse_dates=["hired_at"], dtype={"manager_id": "Int64", "store_id": "Int64"}),
    "stock": pd.read_csv("data/stock.csv"),
}

def _fresh():
    g = {"pd": pd, "np": np}
    for k, v in _DATA.items():
        g[k] = v.copy()
    return g

def _cell(v):
    if v is None:
        return "∅"
    if isinstance(v, pd.Period):
        return v.start_time.strftime("%Y-%m-%d")
    if isinstance(v, (pd.Timestamp, np.datetime64)):
        return pd.Timestamp(v).strftime("%Y-%m-%d")
    try:
        if pd.isna(v):
            return "∅"
    except (TypeError, ValueError):
        pass
    if isinstance(v, (bool, np.bool_)):
        return "t" if v else "f"
    if isinstance(v, (int, float, np.integer, np.floating)):
        return repr(round(float(v), 2) + 0.0)
    s = str(v).strip()
    try:
        return repr(round(float(s), 2) + 0.0)
    except ValueError:
        return s

def _frame(obj):
    if isinstance(obj, pd.Series):
        obj = obj.to_frame()
    elif not isinstance(obj, pd.DataFrame):
        obj = pd.DataFrame({"value": [obj]})
    if any(n is not None for n in obj.index.names):
        obj = obj.reset_index()
    else:
        obj = obj.reset_index(drop=True)
    if isinstance(obj.columns, pd.MultiIndex):
        obj.columns = [" / ".join(map(str, c)) for c in obj.columns]
    return obj

def _rows(obj):
    f = _frame(obj)
    return [str(c) for c in f.columns], [[_cell(v) for v in row] for row in f.itertuples(index=False)]

def _compare(user, expected, ordered):
    if user is None:
        return "Нет ответа: присвойте результат переменной result или оставьте его последней строкой."
    uc, ur = _rows(user)
    ec, er = _rows(expected)
    if len(uc) != len(ec):
        return f"Столбцов: {len(uc)}, а нужно {len(ec)}. Ожидаемые столбцы (с учётом индекса): {', '.join(ec)}."
    if len(ur) != len(er):
        return f"Строк: {len(ur)}, а должно быть {len(er)}."
    a = [repr(r) for r in ur]
    b = [repr(r) for r in er]
    if not ordered:
        a, b = sorted(a), sorted(b)
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            if ordered and sorted(a) == sorted(b):
                return "Строки правильные, но порядок другой. В этой задаче порядок важен."
            return f"Количество строк совпало, но значения отличаются (первое расхождение — строка {i + 1})."
    return None

def _shape(obj):
    c, r = _rows(obj)
    return c, len(r)
`;

export const TASKS = [
  // ---------- Основы
  { id: "b1", topic: "Основы", level: 1, ordered: true,
    title: "Первый взгляд",
    text: "Выведите первые 5 строк таблицы products.",
    hint: "У DataFrame есть метод head().",
    solution: "result = products.head()" },
  { id: "b2", topic: "Основы", level: 1, ordered: true,
    title: "Дорогая электроника",
    text: "Название и цена товаров категории «Электроника» дороже 20 000, от дорогих к дешёвым.",
    hint: "Фильтр через маску: df[(условие1) & (условие2)], потом [['name','price']] и sort_values(..., ascending=False).",
    solution: "result = products[(products.category == 'Электроника') & (products.price > 20000)][['name', 'price']].sort_values('price', ascending=False)" },
  { id: "b3", topic: "Основы", level: 1,
    title: "Новички 2025 года",
    text: "Сколько покупателей зарегистрировалось в 2025 году? Ответ — одно число.",
    hint: "customers.registered_at.dt.year == 2025, затем .sum() по маске или len().",
    solution: "result = (customers.registered_at.dt.year == 2025).sum()" },
  { id: "b4", topic: "Основы", level: 1,
    title: "Без почты",
    text: "customer_id и name покупателей, у которых не указан email.",
    hint: "isna() — проверка на пропуск.",
    solution: "result = customers[customers.email.isna()][['customer_id', 'name']]" },
  { id: "b5", topic: "Основы", level: 1, ordered: true,
    title: "Города по алфавиту",
    text: "Уникальные города покупателей по алфавиту, без пропусков (Series или столбец).",
    hint: "dropna(), drop_duplicates() или unique(), sort_values().",
    solution: "result = customers.city.dropna().drop_duplicates().sort_values()" },
  { id: "b6", topic: "Основы", level: 1,
    title: "Все чайники",
    text: "product_id и name товаров, в названии которых есть «чайник» в любом регистре.",
    hint: "str.contains('чайник', case=False).",
    solution: "result = products[products.name.str.contains('чайник', case=False)][['product_id', 'name']]" },
  { id: "b7", topic: "Основы", level: 1, ordered: true,
    title: "Сколько каких статусов",
    text: "Сколько заказов с каждым статусом: статус и количество, по убыванию количества.",
    hint: "value_counts() уже сортирует по убыванию.",
    solution: "result = orders.status.value_counts()" },

  // ---------- Группировка
  { id: "g1", topic: "Группировка", level: 1,
    title: "Выручка магазинов",
    text: "Выручка (qty × price) каждого магазина по выполненным заказам (status == 'done'), без онлайн-заказов: store_id и сумма.",
    hint: "merge(orders, order_items), отфильтровать, посчитать amount = qty * price, groupby('store_id')['amount'].sum().",
    solution: "d = orders.merge(order_items, on='order_id')\nd = d[(d.status == 'done') & d.store_id.notna()]\nd['amount'] = d.qty * d.price\nresult = d.groupby('store_id')['amount'].sum()" },
  { id: "g2", topic: "Группировка", level: 1,
    title: "Дорогие категории",
    text: "Категории со средней ценой больше 10 000 и эта средняя, округлённая до рубля.",
    hint: "groupby('category').price.mean(), затем фильтр по значению и round().",
    solution: "m = products.groupby('category').price.mean()\nresult = m[m > 10000].round()" },
  { id: "g3", topic: "Группировка", level: 2, ordered: true,
    title: "Топ-5 покупателей",
    text: "Пять покупателей с наибольшей суммой выполненных заказов: customer_id и сумма, по убыванию.",
    hint: "groupby('customer_id').amount.sum().nlargest(5).",
    solution: "d = orders[orders.status == 'done'].merge(order_items, on='order_id')\nresult = (d.qty * d.price).groupby(d.customer_id).sum().nlargest(5)" },
  { id: "g4", topic: "Группировка", level: 2, ordered: true,
    title: "Заказы по месяцам",
    text: "Количество заказов в каждом месяце 2025 года, по порядку месяцев.",
    hint: "orders.groupby(orders.order_date.dt.to_period('M')).size().",
    solution: "result = orders.groupby(orders.order_date.dt.to_period('M')).size()" },
  { id: "g5", topic: "Группировка", level: 2,
    title: "Доля отмен",
    text: "Для каждого офлайн-магазина — доля отменённых заказов в процентах, с одним знаком после запятой.",
    hint: "Среднее от булевой маски — это доля: groupby('store_id').status.apply(lambda s: (s == 'cancelled').mean() * 100).round(1).",
    solution: "o = orders[orders.store_id.notna()]\nresult = (o.status == 'cancelled').groupby(o.store_id).mean().mul(100).round(1)" },
  { id: "g6", topic: "Группировка", level: 2,
    title: "Несколько метрик сразу",
    text: "Для каждой категории товаров: число товаров, минимальная, максимальная и средняя цена (среднюю округлить до рубля).",
    hint: "agg с именованными агрегатами: agg(n=('product_id','count'), mn=('price','min'), ...).",
    solution: "result = products.groupby('category').agg(n=('product_id', 'count'), mn=('price', 'min'), mx=('price', 'max'), avg=('price', 'mean')).round({'avg': 0})" },

  // ---------- Объединение таблиц
  { id: "m1", topic: "Объединение", level: 1,
    title: "Где сделан заказ",
    text: "Для заказов декабря 2025: order_id, имя покупателя и город магазина; у онлайн-заказов вместо города — «онлайн».",
    hint: "merge с customers (inner) и stores (how='left'), затем fillna('онлайн').",
    solution: "d = orders[orders.order_date >= '2025-12-01'].merge(customers, on='customer_id').merge(stores, on='store_id', how='left', suffixes=('', '_store'))\nd['city_store'] = d['city_store'].fillna('онлайн')\nresult = d[['order_id', 'name', 'city_store']]" },
  { id: "m2", topic: "Объединение", level: 2,
    title: "Ни одного заказа",
    text: "customer_id и name покупателей, которые ничего не заказывали.",
    hint: "~customers.customer_id.isin(orders.customer_id) — или merge(..., how='left', indicator=True) и _merge == 'left_only'.",
    solution: "result = customers[~customers.customer_id.isin(orders.customer_id)][['customer_id', 'name']]" },
  { id: "m3", topic: "Объединение", level: 2,
    title: "Товары без продаж",
    text: "product_id и name товаров, которые ни разу не продавались.",
    hint: "Тот же анти-join, только с order_items.",
    solution: "d = products.merge(order_items[['product_id']].drop_duplicates(), on='product_id', how='left', indicator=True)\nresult = d[d['_merge'] == 'left_only'][['product_id', 'name']]" },
  { id: "m4", topic: "Объединение", level: 2,
    title: "Кто чей начальник",
    text: "Имя каждого сотрудника и имя его руководителя (у директора — пусто).",
    hint: "Таблица сливается сама с собой: employees.merge(employees, left_on='manager_id', right_on='employee_id', how='left', suffixes=('', '_m')).",
    solution: "d = employees.merge(employees[['employee_id', 'name']], left_on='manager_id', right_on='employee_id', how='left', suffixes=('', '_m'))\nresult = d[['name', 'name_m']]" },

  // ---------- Сводные таблицы
  { id: "r1", topic: "Сводные таблицы", level: 2,
    title: "Магазины × статусы",
    text: "Сводная таблица: строки — store_id (только офлайн), столбцы — статусы, значения — число заказов (пустые — 0).",
    hint: "pd.crosstab(o.store_id, o.status) или pivot_table(index='store_id', columns='status', values='order_id', aggfunc='count', fill_value=0).",
    solution: "o = orders[orders.store_id.notna()]\nresult = pd.crosstab(o.store_id, o.status)" },
  { id: "r2", topic: "Сводные таблицы", level: 3, ordered: true,
    title: "Выручка: месяц × категория",
    text: "Выручка по выполненным заказам: строки — месяцы 2025 (по порядку), столбцы — категории товаров, пустые — 0.",
    hint: "merge трёх таблиц, month = order_date.dt.to_period('M'), pivot_table(index='month', columns='category', values='amount', aggfunc='sum', fill_value=0).",
    solution: "d = orders[orders.status == 'done'].merge(order_items, on='order_id').merge(products[['product_id', 'category']], on='product_id')\nd['amount'] = d.qty * d.price\nd['month'] = d.order_date.dt.to_period('M')\nresult = d.pivot_table(index='month', columns='category', values='amount', aggfunc='sum', fill_value=0)" },
  { id: "r3", topic: "Сводные таблицы", level: 2,
    title: "Ценовые сегменты",
    text: "Разбейте товары на сегменты по цене: до 2 000 — «дешёвый», от 2 000 до 10 000 — «средний», дороже — «дорогой» (границы: (0, 2000], (2000, 10000], (10000, ∞)). Сколько товаров в каждом сегменте?",
    hint: "pd.cut(products.price, bins=[0, 2000, 10000, np.inf], labels=[...]), затем value_counts().",
    solution: "seg = pd.cut(products.price, bins=[0, 2000, 10000, np.inf], labels=['дешёвый', 'средний', 'дорогой'])\nresult = seg.value_counts()" },

  // ---------- Окна и время
  { id: "w1", topic: "Окна и время", level: 2,
    title: "Какой по счёту заказ",
    text: "Для каждого заказа: customer_id, order_id и номер заказа у этого покупателя (по дате, при равной дате — по order_id), начиная с 1.",
    hint: "Отсортировать по customer_id, order_date, order_id, затем groupby('customer_id').cumcount() + 1.",
    solution: "d = orders.sort_values(['customer_id', 'order_date', 'order_id']).copy()\nd['n'] = d.groupby('customer_id').cumcount() + 1\nresult = d[['customer_id', 'order_id', 'n']]" },
  { id: "w2", topic: "Окна и время", level: 2,
    title: "Самый дорогой в категории",
    text: "Для каждой категории — самый дорогой товар: категория, название, цена.",
    hint: "products.loc[products.groupby('category').price.idxmax()] — или sort_values + drop_duplicates('category').",
    solution: "result = products.loc[products.groupby('category').price.idxmax(), ['category', 'name', 'price']]" },
  { id: "w3", topic: "Окна и время", level: 3, ordered: true,
    title: "Нарастающий итог декабря",
    text: "Для каждого дня декабря 2025 с выполненными заказами: дата, выручка дня и выручка нарастающим итогом. По порядку дат.",
    hint: "groupby('order_date').amount.sum(), затем .cumsum() во второй столбец.",
    solution: "d = orders[(orders.status == 'done') & (orders.order_date >= '2025-12-01')].merge(order_items, on='order_id')\nd['amount'] = d.qty * d.price\ndaily = d.groupby('order_date').amount.sum().to_frame('rev')\ndaily['cum'] = daily.rev.cumsum()\nresult = daily" },
  { id: "w4", topic: "Окна и время", level: 3,
    title: "Пауза между заказами",
    text: "Для каждого заказа: customer_id, order_id и сколько дней прошло с предыдущего заказа этого покупателя (для первого — пусто). Порядок: по дате, затем по order_id.",
    hint: "После сортировки: groupby('customer_id').order_date.diff().dt.days.",
    solution: "d = orders.sort_values(['customer_id', 'order_date', 'order_id']).copy()\nd['gap'] = d.groupby('customer_id').order_date.diff().dt.days\nresult = d[['customer_id', 'order_id', 'gap']]" },
  { id: "w5", topic: "Окна и время", level: 3,
    title: "Топ-3 в каждой категории",
    text: "Для каждой категории — три товара с наибольшей выручкой по выполненным заказам: категория, название, выручка. При равенстве выше товар с меньшим product_id.",
    hint: "Выручка по товару, sort_values(['category', 'rev', 'product_id'], ascending=[True, False, True]), groupby('category').head(3).",
    solution: "d = orders[orders.status == 'done'].merge(order_items, on='order_id')\nd['amount'] = d.qty * d.price\nrev = d.groupby('product_id').amount.sum().rename('rev').reset_index().merge(products, on='product_id')\nrev = rev.sort_values(['category', 'rev', 'product_id'], ascending=[True, False, True])\nresult = rev.groupby('category').head(3)[['category', 'name', 'rev']]" },
  { id: "w6", topic: "Окна и время", level: 3,
    title: "Доля товара в категории",
    text: "Для каждого товара с продажами: название, категория и доля его выручки в выручке категории в процентах, с одним знаком (выполненные заказы).",
    hint: "transform('sum') возвращает сумму группы для каждой строки: rev / rev.groupby(category).transform('sum').",
    solution: "d = orders[orders.status == 'done'].merge(order_items, on='order_id')\nd['amount'] = d.qty * d.price\nr = d.groupby('product_id').amount.sum().rename('rev').reset_index().merge(products, on='product_id')\nr['share'] = (r.rev / r.groupby('category').rev.transform('sum') * 100).round(1)\nresult = r[['name', 'category', 'share']]" },
  { id: "w7", topic: "Окна и время", level: 3, ordered: true,
    title: "Скользящее среднее",
    text: "Таблица из трёх столбцов: дата (все 31 день декабря 2025), выручка выполненных заказов за день (дни без продаж — 0) и скользящее среднее за 7 дней (для первых шести дней — по имеющимся дням), округлённое до копеек.",
    hint: "Суммы по дням, reindex(pd.date_range('2025-12-01', '2025-12-31'), fill_value=0), rolling(7, min_periods=1).mean().",
    solution: "d = orders[(orders.status == 'done') & (orders.order_date >= '2025-12-01')].merge(order_items, on='order_id')\nd['amount'] = d.qty * d.price\ndays = pd.date_range('2025-12-01', '2025-12-31')\nrev = d.groupby('order_date').amount.sum().reindex(days, fill_value=0)\nresult = pd.DataFrame({'day': days, 'rev': rev.values, 'ma7': rev.rolling(7, min_periods=1).mean().round(2).values})" },

  // ---------- Чистка данных
  { id: "c1", topic: "Чистка данных", level: 2,
    title: "Дубли почты",
    text: "Email, которые встречаются у нескольких покупателей, и сколько раз каждый встречается.",
    hint: "value_counts() пропускает NaN по умолчанию; оставить значения > 1.",
    solution: "vc = customers.email.value_counts()\nresult = vc[vc > 1]" },
  { id: "c2", topic: "Чистка данных", level: 2,
    title: "Города с пропусками",
    text: "Сколько покупателей в каждом городе; у кого город не указан — считать как «не указан».",
    hint: "fillna('не указан').value_counts().",
    solution: "result = customers.city.fillna('не указан').value_counts()" },
  { id: "c3", topic: "Чистка данных", level: 2,
    title: "Ловушка NaN",
    text: "Сколько покупателей НЕ из Москвы? Покупатели без города тоже считаются.",
    hint: "Сравните с SQL: там NULL <> 'Москва' не даёт истину, а в pandas NaN != 'Москва' — это True. Проверьте, что пропуски действительно посчитались.",
    solution: "result = (customers.city != 'Москва').sum()" },
  { id: "c4", topic: "Чистка данных", level: 3, ordered: true,
    title: "Дни без продаж",
    text: "Даты декабря 2025, в которые не было ни одного заказа, по порядку.",
    hint: "pd.date_range и difference() или ~isin().",
    solution: "days = pd.Series(pd.date_range('2025-12-01', '2025-12-31'))\nresult = days[~days.isin(orders.order_date)]" },
  { id: "c5", topic: "Чистка данных", level: 3,
    title: "Перераспределение остатков",
    text: "Пары магазинов для перемещения: product_id, магазин-донор (остаток > 25) и магазин-получатель (остаток < 3) того же товара.",
    hint: "Слияние stock с самим собой по product_id, затем фильтр по остаткам и разным store_id.",
    solution: "p = stock.merge(stock, on='product_id', suffixes=('_d', '_r'))\nresult = p[(p.qty_d > 25) & (p.qty_r < 3) & (p.store_id_d != p.store_id_r)][['product_id', 'store_id_d', 'store_id_r']]" },

  // ---------- Изменение данных
  { id: "d1", topic: "Изменение данных", level: 1, ordered: true,
    title: "Книги подорожали",
    text: "Повысьте цены всех книг на 10% (округлить до копеек) и верните всю таблицу products: product_id и price, по порядку product_id.",
    hint: "products.loc[маска, 'price'] = (products.loc[маска, 'price'] * 1.1).round(2).",
    solution: "m = products.category == 'Книги'\nproducts.loc[m, 'price'] = (products.loc[m, 'price'] * 1.1).round(2)\nresult = products[['product_id', 'price']].sort_values('product_id')" },
  { id: "d2", topic: "Изменение данных", level: 1,
    title: "Новый столбец",
    text: "Добавьте в order_items столбец amount = qty × price и верните order_id и сумму заказа (по всем позициям) для заказов с суммой больше 150 000.",
    hint: "order_items.assign(amount=...) → groupby('order_id').amount.sum() → фильтр.",
    solution: "s = order_items.assign(amount=order_items.qty * order_items.price).groupby('order_id').amount.sum()\nresult = s[s > 150000]" },
];
