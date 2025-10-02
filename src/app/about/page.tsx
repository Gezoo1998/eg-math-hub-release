import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Calculator, Users, BookOpen, Target, Heart, Award } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 transition-theme">
      <Navbar />
      
      <main className="pt-20">
        {/* Hero Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-8">
              <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full">
                <Calculator className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
              عننا - المكان اللي فيه الأفكار تلاقي الرياضة
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
              موقع تعليمي متخصص في الرياضة بالعربي، هدفنا نخلي المفاهيم الصعبة سهلة ومفهومة لكل طالب عايز يتعلم
            </p>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-dark-800">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                رسالتنا
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                إحنا مؤمنين إن الرياضة هي لغة الكون، وعايزين نخلي اللغة دي مفهومة ومحبوبة لكل الطلاب العرب
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20">
                <div className="flex justify-center mb-6">
                  <div className="flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full">
                    <Target className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  هدفنا
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  نبسط المفاهيم الرياضية الصعبة ونقدمها بطريقة شيقة ومفهومة للطلاب العرب في كل المراحل التعليمية
                </p>
              </div>

              <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
                <div className="flex justify-center mb-6">
                  <div className="flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full">
                    <BookOpen className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  طريقتنا
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  بنعتمد على أحدث الطرق التعليمية والتقنيات التفاعلية عشان نضمن إن المعلومة توصل بأحسن شكل ممكن
                </p>
              </div>

              <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
                <div className="flex justify-center mb-6">
                  <div className="flex items-center justify-center w-16 h-16 bg-green-600 rounded-full">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                  مجتمعنا
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  بنبني مجتمع تعليمي متفاعل يضم الطلاب والمدرسين وعشاق الرياضة من كل أنحاء الوطن العربي
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                إيه اللي يميزنا
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-300">
                بنقدم تجربة تعليمية مميزة ومتكاملة
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="flex items-start space-x-4 rtl:space-x-reverse">
                <div className="flex items-center justify-center w-12 h-12 bg-primary-600 rounded-lg flex-shrink-0">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    محتوى بالعربي
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    كل المقالات والشروحات مكتوبة بالعامية المصرية المعتدلة مع استخدام المصطلحات الرياضية الصحيحة
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 rtl:space-x-reverse">
                <div className="flex items-center justify-center w-12 h-12 bg-blue-600 rounded-lg flex-shrink-0">
                  <Calculator className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    معادلات رياضية تفاعلية
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    بنستخدم تقنية LaTeX عشان نعرض المعادلات الرياضية بشكل واضح وجميل يسهل فهمها
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 rtl:space-x-reverse">
                <div className="flex items-center justify-center w-12 h-12 bg-green-600 rounded-lg flex-shrink-0">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    تصنيفات متنوعة
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    بنغطي كل فروع الرياضة من الجبر والهندسة لحد التفاضل والتكامل والتوبولوجي
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 rtl:space-x-reverse">
                <div className="flex items-center justify-center w-12 h-12 bg-purple-600 rounded-lg flex-shrink-0">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    جودة عالية
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    بنحرص على تقديم محتوى عالي الجودة مراجع من خبراء في الرياضة
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quote Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary-600 to-primary-700">
          <div className="max-w-4xl mx-auto text-center">
            <blockquote className="text-2xl md:text-3xl font-bold text-white mb-6">
              "الرياضيات هي الأبجدية التي كتب الله بها الكون"
            </blockquote>
            <cite className="text-primary-100 text-lg">
              - جاليليو جاليلي
            </cite>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-dark-800">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
              تواصل معانا
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              إحنا مرحبين بأسئلتكم واقتراحاتكم عشان نطور الموقع ونحسن المحتوى
            </p>
            <div className="bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-2xl p-8">
              <p className="text-gray-700 dark:text-gray-300 text-lg mb-6">
                لو عندك أي استفسار أو اقتراح، متترددش تتواصل معانا عبر الواتساب
              </p>
              <a 
                href="https://wa.me/201022372501" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5 ml-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                </svg>
                تواصل معانا على الواتساب
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}