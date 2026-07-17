import type { Locale } from "./config";

/**
 * Default UI strings (the "source"). These seed the editable `Translation`
 * table and act as the runtime fallback when a DB string is missing.
 *
 * en = English (canonical). my = Burmese. kac = Jinghpaw / Kachin (Latin script).
 * The Burmese & Kachin values are a solid starting point — the shop owner can
 * refine any string live from the admin → Translations editor.
 */
export const DEFAULT_TRANSLATIONS: Record<string, Record<Locale, string>> = {
  // Navigation
  "nav.home": { en: "Home", my: "ပင်မ", kac: "Nta" },
  "nav.shop": { en: "Shop", my: "ဈေးဝယ်ရန်", kac: "Dut na" },
  "nav.collections": { en: "Collections", my: "စုစည်းမှုများ", kac: "Collections" },
  "nav.about": { en: "Our Story", my: "ကျွန်ုပ်တို့အကြောင်း", kac: "Anhte a Lam" },
  "nav.contact": { en: "Contact", my: "ဆက်သွယ်ရန်", kac: "Shaga na" },
  "nav.cart": { en: "Cart", my: "စျေးခြင်း", kac: "Cart" },
  "nav.search": { en: "Search", my: "ရှာဖွေ", kac: "Tam" },

  // Hero
  "hero.eyebrow": { en: "Handwoven in Kachin State", my: "ကချင်ပြည်နယ်မှ လက်ရက်ကန်း", kac: "Jinghpaw Mungdan kaw galaw ai" },
  "hero.title": { en: "Heritage Woven by Hand", my: "လက်ဖြင့်ရက်လုပ်သော အမွေအနှစ်", kac: "Lata hte da ai Htunghking" },
  "hero.subtitle": {
    en: "Ceremonial textiles, silverwork and traditional dress — crafted by Kachin artisans, carried to the world.",
    my: "ကချင်လက်မှုပညာရှင်များ ဖန်တီးထားသော ရိုးရာအဝတ်အထည်၊ ငွေထည်နှင့် အမွေအနှစ်များ။",
    kac: "Jinghpaw artisan ni galaw ai htunghking palawng, gumhpraw bungli hte traditional palawng.",
  },
  "hero.cta_shop": { en: "Explore the Collection", my: "စုစည်းမှုကို ကြည့်ရန်", kac: "Collection Yu u" },
  "hero.cta_story": { en: "Our Heritage", my: "ကျွန်ုပ်တို့၏ အမွေအနှစ်", kac: "Anhte a Htunghking" },

  // Home sections
  "home.featured_title": { en: "Featured Pieces", my: "ထူးခြားသော ပစ္စည်းများ", kac: "Featured Arung Arai" },
  "home.featured_sub": { en: "Signature works from our master weavers", my: "ကျွမ်းကျင်ရက်ကန်းသမားများ၏ လက်ရာများ", kac: "Anhte a da hpe ai ni a kasa" },
  "home.categories_title": { en: "Shop by Tradition", my: "အမျိုးအစားအလိုက်", kac: "Category hte Dut u" },
  "home.story_title": { en: "Threads of the Kachin Hills", my: "ကချင်တောင်တန်းများ၏ အမွေအနှစ်", kac: "Jinghpaw Bum a Htunghking" },
  "home.story_body": {
    en: "For generations, the Kachin people have woven identity into cloth — every motif a story, every silver ornament a blessing. Each piece you see here is made by hand in the highlands of northern Myanmar.",
    my: "မျိုးဆက်များစွာ ကချင်လူမျိုးတို့သည် အထည်တွင် ဝိသေသလက္ခဏာများကို ရက်လုပ်ခဲ့ကြသည်။ ပုံစံတိုင်းသည် ဇာတ်လမ်းတစ်ပုဒ်ဖြစ်သည်။",
    kac: "Shawng de na prat ni kaw, Jinghpaw amyu ni gaw palawng kaw shanhte a myit masin da ai. Motif langai mi gaw maumwi langai re.",
  },
  "home.story_cta": { en: "Read Our Story", my: "ကျွန်ုပ်တို့အကြောင်း", kac: "Maumwi Hti u" },
  "home.newsletter_title": { en: "Join the Heritage Circle", my: "သတင်းလွှာ စာရင်းသွင်းပါ", kac: "Heritage Circle hte Rau u" },
  "home.newsletter_sub": { en: "Early access to new pieces and the stories behind them.", my: "ပစ္စည်းအသစ်များနှင့် ၎င်းတို့၏ဇာတ်လမ်းများ", kac: "Arung arai nnan hte shanhte a maumwi" },
  "home.newsletter_cta": { en: "Subscribe", my: "စာရင်းသွင်းရန်", kac: "Subscribe" },

  // Product
  "product.add_to_cart": { en: "Add to Cart", my: "စျေးခြင်းထဲထည့်ရန်", kac: "Cart de Bang u" },
  "product.buy_now": { en: "Buy Now", my: "ယခုဝယ်ရန်", kac: "Ya Mari u" },
  "product.out_of_stock": { en: "Out of Stock", my: "ပစ္စည်းကုန်", kac: "Ma sai" },
  "product.in_stock": { en: "In Stock", my: "ပစ္စည်းရှိ", kac: "Nga ai" },
  "product.low_stock": { en: "Only a few left", my: "အနည်းငယ်သာကျန်", kac: "Kachyi sha ngam" },
  "product.size": { en: "Size", my: "အရွယ်အစား", kac: "Kaba" },
  "product.color": { en: "Color", my: "အရောင်", kac: "Mhka" },
  "product.quantity": { en: "Quantity", my: "အရေအတွက်", kac: "Mahkrun" },
  "product.material": { en: "Material", my: "ပစ္စည်း", kac: "Material" },
  "product.origin": { en: "Origin", my: "မူရင်းဒေသ", kac: "Shanhpyi" },
  "product.care": { en: "Care", my: "ထိန်းသိမ်းမှု", kac: "Care" },
  "product.description": { en: "Description", my: "ဖော်ပြချက်", kac: "Tsun shaga" },
  "product.story": { en: "The Story", my: "ဇာတ်လမ်း", kac: "Maumwi" },
  "product.related": { en: "You May Also Love", my: "ဆက်စပ်ပစ္စည်းများ", kac: "Nang ra na" },
  "product.free_size": { en: "Free Size", my: "အရွယ်အစားလွတ်", kac: "Free Size" },

  // Cart
  "cart.title": { en: "Your Cart", my: "သင်၏စျေးခြင်း", kac: "Na a Cart" },
  "cart.empty": { en: "Your cart is empty", my: "စျေးခြင်းတွင် ပစ္စည်းမရှိပါ", kac: "Cart kata n nga ai" },
  "cart.empty_cta": { en: "Continue Shopping", my: "ဆက်လက်ဝယ်ယူရန်", kac: "Matut Dut u" },
  "cart.subtotal": { en: "Subtotal", my: "စုစုပေါင်းခွဲ", kac: "Subtotal" },
  "cart.shipping": { en: "Shipping", my: "ပို့ဆောင်ခ", kac: "Sa mara" },
  "cart.total": { en: "Total", my: "စုစုပေါင်း", kac: "Yawng" },
  "cart.checkout": { en: "Checkout", my: "ငွေချေရန်", kac: "Checkout" },
  "cart.remove": { en: "Remove", my: "ဖယ်ရှားရန်", kac: "Shai kau" },

  // Checkout
  "checkout.title": { en: "Checkout", my: "ငွေချေခြင်း", kac: "Checkout" },
  "checkout.contact": { en: "Contact & Delivery", my: "ဆက်သွယ်ရန်နှင့် ပို့ဆောင်ရေး", kac: "Shaga hte Sa mara" },
  "checkout.full_name": { en: "Full Name", my: "အမည်အပြည့်အစုံ", kac: "Mying" },
  "checkout.phone": { en: "Phone Number", my: "ဖုန်းနံပါတ်", kac: "Phone Namba" },
  "checkout.email": { en: "Email (optional)", my: "အီးမေးလ် (ရွေးချယ်)", kac: "Email (ra yang)" },
  "checkout.address": { en: "Delivery Address", my: "ပို့ဆောင်မည့်လိပ်စာ", kac: "Sa mara shara" },
  "checkout.city": { en: "City / Town", my: "မြို့", kac: "Mare" },
  "checkout.region": { en: "State / Region", my: "ပြည်နယ်/တိုင်း", kac: "Mungdan" },
  "checkout.notes": { en: "Order Notes (optional)", my: "မှတ်ချက် (ရွေးချယ်)", kac: "Matsing (ra yang)" },
  "checkout.payment_method": { en: "Payment Method", my: "ငွေပေးချေမှုနည်းလမ်း", kac: "Gumhpraw jaw hkran" },
  "checkout.cod": { en: "Cash on Delivery", my: "ပစ္စည်းရောက်မှ ငွေချေ", kac: "Du ai shaloi Jaw" },
  "checkout.cod_desc": { en: "Pay with cash when your order arrives.", my: "ပစ္စည်းရောက်ရှိချိန် ငွေသားဖြင့်ပေးချေပါ။", kac: "Arung du ai shaloi gumhpraw jaw u." },
  "checkout.bank_transfer": { en: "Bank Transfer", my: "ဘဏ်လွှဲ", kac: "Bank Transfer" },
  "checkout.bank_transfer_desc": { en: "Transfer to our account and upload your receipt.", my: "ကျွန်ုပ်တို့အကောင့်သို့ လွှဲပြီး ပြေစာတင်ပါ။", kac: "Anhte a account de transfer galaw nna receipt upload u." },
  "checkout.bank_instructions": { en: "Transfer the total to one of the accounts below, then upload a photo of your receipt.", my: "အောက်ပါအကောင့်တစ်ခုသို့ စုစုပေါင်းပမာဏ လွှဲပြောင်းပြီး ပြေစာဓာတ်ပုံတင်ပါ။", kac: "Npawt na account langai de yawng ni transfer galaw nna receipt sumla upload u." },
  "checkout.upload_slip": { en: "Upload Payment Receipt", my: "ငွေလွှဲပြေစာတင်ရန်", kac: "Receipt Upload u" },
  "checkout.place_order": { en: "Place Order", my: "မှာယူရန်", kac: "Order Tawn u" },
  "checkout.order_summary": { en: "Order Summary", my: "မှာယူမှုအကျဉ်း", kac: "Order Summary" },
  "checkout.shipping_fee": { en: "Shipping Fee", my: "ပို့ဆောင်ခ", kac: "Sa mara mana" },
  "checkout.free_shipping": { en: "Free", my: "အခမဲ့", kac: "Manu n lu" },

  // Order confirmation
  "order.success_title": { en: "Thank you for your order!", my: "မှာယူမှုအတွက် ကျေးဇူးတင်ပါသည်!", kac: "Order na matu chyeju kaba sai!" },
  "order.success_body": { en: "We've received your order and will confirm it shortly. Keep your order number for reference.", my: "သင်၏မှာယူမှုကို လက်ခံရရှိပြီး မကြာမီအတည်ပြုပါမည်။", kac: "Na a order hkam la sai, jahkring sha sadi jaw na." },
  "order.order_number": { en: "Order Number", my: "မှာယူမှုနံပါတ်", kac: "Order Namba" },
  "order.status": { en: "Status", my: "အခြေအနေ", kac: "Status" },
  "order.continue": { en: "Continue Shopping", my: "ဆက်လက်ဝယ်ယူရန်", kac: "Matut Dut u" },

  // Footer
  "footer.tagline": { en: "Kachin heritage, woven for the world.", my: "ကမ္ဘာအတွက် ရက်လုပ်သော ကချင်အမွေအနှစ်။", kac: "Mungkan a matu da ai Jinghpaw htunghking." },
  "footer.quick_links": { en: "Explore", my: "ရှာဖွေရန်", kac: "Tam u" },
  "footer.customer_care": { en: "Customer Care", my: "ဝန်ဆောင်မှု", kac: "Customer Care" },
  "footer.follow": { en: "Follow Us", my: "ကျွန်ုပ်တို့ကို စောင့်ကြည့်ပါ", kac: "Anhte hpe Hkan u" },
  "footer.rights": { en: "All rights reserved.", my: "မူပိုင်ခွင့်အားလုံး ရယူထားသည်။", kac: "All rights reserved." },
  "footer.made_in": { en: "Made in Kachin State, Myanmar", my: "မြန်မာနိုင်ငံ၊ ကချင်ပြည်နယ်တွင် ထုတ်လုပ်သည်", kac: "Myen Mungdan, Jinghpaw Mungdan kaw galaw ai" },

  // Common
  "common.view_all": { en: "View All", my: "အားလုံးကြည့်ရန်", kac: "Yawng Yu u" },
  "common.learn_more": { en: "Learn More", my: "ပိုမိုလေ့လာရန်", kac: "Grau Chye u" },
  "common.new": { en: "New", my: "အသစ်", kac: "Nnan" },
  "common.sale": { en: "Sale", my: "လျှော့စျေး", kac: "Sale" },
  "common.back": { en: "Back", my: "နောက်သို့", kac: "Hpang de" },
  "common.search_placeholder": { en: "Search for textiles, silver, dress…", my: "အထည်၊ ငွေထည်၊ အဝတ်အစား ရှာရန်…", kac: "Palawng, gumhpraw tam u…" },
  "common.from": { en: "From", my: "မှ", kac: "Kaw nna" },
  "common.filter": { en: "Filter", my: "စစ်ထုတ်ရန်", kac: "Filter" },
  "common.sort": { en: "Sort", my: "စီစဉ်ရန်", kac: "Sort" },
  "common.all": { en: "All", my: "အားလုံး", kac: "Yawng" },
  "common.required": { en: "required", my: "လိုအပ်သည်", kac: "ra ai" },
  "common.optional": { en: "optional", my: "ရွေးချယ်", kac: "ra yang" },

  // Custom / made-to-measure sizing
  "product.standard_size": { en: "Standard Size", my: "ပုံမှန်အရွယ်အစား", kac: "Standard Kaba" },
  "product.custom_size": { en: "Custom (Made to Measure)", my: "အသွယ်လိုက် ချုပ်လုပ်", kac: "Tinang a Kaba" },
  "product.custom_size_desc": {
    en: "Tailored to your exact measurements by our artisans.",
    my: "ကျွန်ုပ်တို့၏ လက်မှုပညာရှင်များမှ သင့်အတိုင်းအတာအတိအကျဖြင့် ချုပ်လုပ်ပေးသည်။",
    kac: "Anhte a artisan ni nang a kaba hte galaw ya na.",
  },
  "product.measurements": { en: "Your Measurements", my: "သင်၏အတိုင်းအတာများ", kac: "Na a Kaba ni" },
  "product.measurement_hint": {
    en: "Enter each measurement. Our tailor will follow up if anything is unclear.",
    my: "အတိုင်းအတာတစ်ခုစီကို ဖြည့်ပါ။ မရှင်းလင်းပါက ကျွန်ုပ်တို့ဆက်သွယ်ပါမည်။",
    kac: "Kaba langai hpra bang u. N san seng yang anhte shaga na.",
  },
  "product.tailoring_fee": { en: "Tailoring fee", my: "ချုပ်လုပ်ခ", kac: "Galaw mana" },

  // Checkout — bank selection
  "checkout.select_bank": { en: "Which account did you transfer to?", my: "မည်သည့်အကောင့်သို့ လွှဲခဲ့သနည်း။", kac: "Account hkanang de transfer galaw ai rai?" },
  "checkout.select_bank_required": { en: "Please select the account you paid to.", my: "သင်ပေးချေခဲ့သည့်အကောင့်ကို ရွေးချယ်ပါ။", kac: "Nang jaw ai account lata u." },

  // Order tracking
  "nav.track": { en: "Track Order", my: "မှာယူမှုကြည့်ရန်", kac: "Order Yu u" },
  "track.title": { en: "Track Your Order", my: "သင်၏မှာယူမှုကို ခြေရာခံပါ", kac: "Na a Order Tam u" },
  "track.subtitle": {
    en: "Enter your order number and phone to see the latest status.",
    my: "နောက်ဆုံးအခြေအနေကြည့်ရန် မှာယူမှုနံပါတ်နှင့် ဖုန်းနံပါတ်ထည့်ပါ။",
    kac: "Order namba hte phone bang nna status yu u.",
  },
  "track.order_number": { en: "Order Number", my: "မှာယူမှုနံပါတ်", kac: "Order Namba" },
  "track.phone": { en: "Phone Number", my: "ဖုန်းနံပါတ်", kac: "Phone Namba" },
  "track.lookup": { en: "Track Order", my: "ရှာဖွေရန်", kac: "Tam u" },
  "track.not_found": {
    en: "No order found with that number and phone. Please check and try again.",
    my: "ထိုနံပါတ်နှင့်ဖုန်းဖြင့် မှာယူမှုမတွေ့ပါ။ ပြန်စစ်ဆေးပါ။",
    kac: "Dai namba hte phone hte order n mu ai. Bai yu u.",
  },
  "track.rate_limited": {
    en: "Too many attempts. Please wait a few minutes and try again.",
    my: "ကြိုးစားမှုများလွန်းပါသည်။ ခဏစောင့်ပြီး ပြန်ကြိုးစားပါ။",
    kac: "Grai law hkum sai. Jahkring mi la nna bai tam u.",
  },
  "track.placed_on": { en: "Placed on", my: "မှာယူသည့်ရက်", kac: "Tawn ai shani" },
  "track.fulfilment": { en: "Order Status", my: "မှာယူမှုအခြေအနေ", kac: "Order Status" },
  "track.payment": { en: "Payment Status", my: "ငွေပေးချေမှုအခြေအနေ", kac: "Gumhpraw Status" },

  // Status labels (customer-facing)
  "status.PENDING": { en: "Pending", my: "ဆိုင်းငံ့ဆဲ", kac: "La nga ai" },
  "status.CONFIRMED": { en: "Confirmed", my: "အတည်ပြုပြီး", kac: "Sadi sai" },
  "status.PROCESSING": { en: "Processing", my: "ပြင်ဆင်နေဆဲ", kac: "Galaw nga ai" },
  "status.SHIPPED": { en: "Shipped", my: "ပို့ဆောင်ပြီး", kac: "Sa sai" },
  "status.DELIVERED": { en: "Delivered", my: "လက်ခံရရှိပြီး", kac: "Du sai" },
  "status.CANCELLED": { en: "Cancelled", my: "ပယ်ဖျက်ပြီး", kac: "Hkring kau sai" },
  "payment.UNPAID": { en: "Unpaid", my: "မပေးချေရသေး", kac: "N jaw shi ai" },
  "payment.AWAITING_VERIFICATION": { en: "Awaiting Verification", my: "အတည်ပြုရန်စောင့်ဆဲ", kac: "Sadi la nga ai" },
  "payment.VERIFIED": { en: "Verified", my: "အတည်ပြုပြီး", kac: "Sadi sai" },
  "payment.REJECTED": { en: "Rejected", my: "ငြင်းပယ်ခံရ", kac: "Hkap kau sai" },
};
