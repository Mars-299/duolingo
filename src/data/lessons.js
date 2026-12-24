function question(text, code, options, answer, explanation) {
  return { text, code, options, answer, explanation }
}

const courses = [
  {
    title: 'print() buyrug‘i', description: 'Ekranga matn chiqarish',
    questions: [
      question('Ekranga Salom so‘zini chiqaring.', '__________', ['print("Salom")', 'show("Salom")', 'print(Salom)'], 0, 'print() ekranga chiqaradi. Matn qo‘shtirnoq ichida yoziladi.'),
      question('Ekranda nima ko‘rinadi?', 'print("Python!")', ['"Python!"', 'Python!', 'Python'], 1, 'Qo‘shtirnoqlar matn chegarasini bildiradi va ekranga chiqmaydi.'),
      question('Qaysi qatorda qavslar to‘g‘ri yopilgan?', '# Kitob so‘zini chiqaring', ['print "Kitob"', 'print("Kitob"', 'print("Kitob")'], 2, 'Python 3 da funksiya chaqirish uchun ikkala qavs ham kerak.'),
      question('Bu ikki so‘z qanday ajratiladi?', 'print("Oq", "qor")', ['Vergul bilan', 'Bitta bo‘sh joy bilan', 'Ajratilmaydi'], 1, 'print() odatda qiymatlar orasiga bitta bo‘sh joy qo‘yadi.'),
      question('Natija necha qatorda chiqadi?', 'print("Bir")\nprint("Ikki")', ['2', '1', '0'], 0, 'Har bir print() odatda qator oxiriga yangi qator belgisi qo‘shadi.'),
    ],
  },
  {
    title: 'Matn va sonlar', description: 'Qiymat turlarini farqlash',
    questions: [
      question('Hisoblash natijasini toping.', 'print(7 + 3)', ['73', '7 + 3', '10'], 2, 'Ikkala qiymat ham son, shuning uchun ular qo‘shiladi.'),
      question('Matnlar qo‘shilganda nima chiqadi?', 'print("7" + "3")', ['10', '73', '7 3'], 1, 'Matnlar orasidagi + ularni ketma-ket ulaydi.'),
      question('Qaysi qiymat butun son?', 'print(____)', ['42', '"42"', '4.2'], 0, '42 butun son, "42" matn, 4.2 esa kasr son.'),
      question('Natijani tanlang.', 'print("Ha" * 3)', ['Ha3', 'Ha Ha Ha', 'HaHaHa'], 2, 'Matnni butun songa ko‘paytirish matnni takrorlaydi.'),
      question('Natija 9 bo‘lishi uchun matnni qanday songa aylantirasiz?', 'print(____("8") + 1)', ['str', 'int', 'print'], 1, 'int("8") matndan 8 butun sonini hosil qiladi.'),
    ],
  },
  {
    title: 'O‘zgaruvchilar', description: 'Ma’lumotlarni nomlab saqlash',
    questions: [
      question('yosh o‘zgaruvchisiga 18 soni biriktirilgan. Uning qiymatini ekranga chiqaring.', 'yosh = 18\n__________', ['print(yosh)', 'print("yosh")', 'show(yosh)'], 0, 'Qo‘shtirnoqsiz yosh o‘zgaruvchining qiymatini bildiradi.'),
      question('ism o‘zgaruvchisiga Lola matnini biriktiring.', '__________\nprint(ism)', ['ism == "Lola"', 'ism = Lola', 'ism = "Lola"'], 2, 'Qiymat biriktirish uchun = ishlatiladi. Matn qo‘shtirnoqqa olinadi.'),
      question('Oxirgi qiymat nechaga teng?', 'x = 4\nx = x + 2\nprint(x)', ['4', '6', '2'], 1, 'Avval 4 ga 2 qo‘shiladi, keyin natija x ga saqlanadi.'),
      question('Qaysi nom Python qoidalariga mos?', '____ = 12', ['1son', 'bir son', 'bir_son'], 2, 'Nom raqamdan boshlanmaydi va bo‘sh joy o‘rnida pastki chiziq ishlatiladi.'),
      question('Ekranga nima chiqadi?', 'a = 5\nb = a\na = 9\nprint(b)', ['5', '9', '14'], 0, 'b ga 5 biriktirilgan. a ga yangi qiymat berish b ni o‘zgartirmaydi.'),
    ],
  },
  {
    title: 'input() bilan ishlash', description: 'Foydalanuvchidan qiymat olish',
    questions: [
      question('Ismni klaviaturadan o‘qish uchun qaysi funksiya kerak?', 'ism = ____("Ismingiz: ")', ['print', 'input', 'str'], 1, 'input() so‘rovni ko‘rsatadi va kiritilgan matnni qaytaradi.'),
      question('7 kiritilsa, x qanday turda bo‘ladi?', 'x = input()', ['Matn', 'Butun son', 'Kasr son'], 0, 'input() raqam kiritilganda ham matn qaytaradi.'),
      question('5 kiritilsa, natija qanday bo‘ladi?', 'x = input()\nprint(x + "1")', ['6', '5 1', '51'], 2, 'Ikkala qiymat ham matn bo‘lgani uchun ular ulanadi.'),
      question('Butun yoshni o‘qib, unga 1 qo‘shing.', 'yosh = ______\nprint(yosh + 1)', ['input()', 'int(input())', 'str(input())'], 1, 'int() kiritilgan raqamli matnni butun songa aylantiradi.'),
      question('2.5 kabi kasr sonni o‘qish uchun qaysi funksiya mos?', 'narx = ____(input())', ['float', 'int', 'print'], 0, 'float() nuqtali kasr yozuvini songa aylantiradi.'),
    ],
  },
  {
    title: '1-bo‘lim sinovi', description: 'O‘rganganlaringizni sinab ko‘ring',
    questions: [
      question('Ali kiritilsa, oxirgi qatorda nima chiqadi?', 'ism = input()\nprint("Salom,", ism)', ['Salom,ism', 'Salom, Ali', 'Salom,Ali'], 1, 'print() vergul bilan berilgan qiymatlar orasiga bo‘sh joy qo‘yadi.'),
      question('Umumiy narxni hisoblang.', 'narx = 8\nsoni = 3\nprint(narx * soni)', ['11', '83', '24'], 2, 'Yulduzcha sonlarni ko‘paytiradi.'),
      question('4 kiritilganda natijani toping.', 'n = int(input())\nprint(n * 2)', ['8', '44', '42'], 0, 'int() natijasi son bo‘lgani uchun 4 ikki baravar oshadi.'),
      question('Ekranga Ball: 10 yozuvini bitta matn sifatida chiqaring.', 'ball = 10\nprint("Ball: " + ____)', ['ball', 'str(ball)', 'int(ball)'], 1, 'str() sonni matnga aylantiradi va + matnlarni ulaydi.'),
      question('Qaysi qiymat chiqadi?', 'a = 2\nb = 3\na = a + b * 2\nprint(a)', ['10', '7', '8'], 2, 'Avval 3 ni 2 ga ko‘paytiramiz, so‘ng 2 ni qo‘shamiz.'),
    ],
  },
  {
    title: 'Shart operatorlari (if / else)', description: 'Shartga qarab kodni bajarish',
    questions: [
      question('Shart rost bo‘lsa nima chiqadi?', 'x = 6\nif x > 5:\n    print("Katta")\nelse:\n    print("Kichik")', ['Katta', 'Kichik', '6'], 0, '6 soni 5 dan katta, shuning uchun if bloki ishlaydi.'),
      question('Tenglikni tekshiruvchi belgini tanlang.', 'x = 3\nif x ____ 3:\n    print("Teng")', ['=', '==', '!='], 1, 'Ikki tenglik belgisi qiymatlarni solishtiradi.'),
      question('if satri oxirida qaysi belgi kerak?', 'if True__\n    print("Ha")', [';', ',', ':'], 2, 'Ikki nuqta shartdan keyin kod bloki boshlanishini bildiradi.'),
      question('Shart yolg‘on bo‘lsa qaysi blok ishlaydi?', 'if 2 > 7:\n    print(1)\nelse:\n    print(2)', ['else', 'if', 'Ikkalasi'], 0, 'else shart bajarilmaganda ishlaydi.'),
      question('Ekranga qanday natija chiqadi?', 'n = 8\nif n % 2 == 0:\n    print("Juft")\nelse:\n    print("Toq")', ['Toq', 'Juft', '0'], 1, '8 ni 2 ga bo‘lganda qoldiq nol, demak son juft.'),
    ],
  },
]

export const lessons = courses.filter(lesson => lesson.course !== 'web')
export const webLessons = courses.filter(lesson => lesson.course === 'web')
